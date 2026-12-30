"""Blood language: a small, safe, expression-oriented teaching runtime.

This first release is an interpreter, not a native compiler. It deliberately has no
Python eval, imports, filesystem, network, process or reflection access.
"""
from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass

MAX_SOURCE = 20_000
MAX_STEPS = 20_000
MAX_OUTPUT = 8_000
MAX_DEPTH = 40


class BloodError(Exception):
    pass


@dataclass
class Token:
    kind: str
    value: str
    line: int
    col: int


_TOKEN = re.compile(
    r"(?P<SPACE>[ \t\r]+)|(?P<NEWLINE>\n)|(?P<COMMENT>//[^\n]*)|"
    r"(?P<NUMBER>(?:\d+\.\d+|\d+))|"
    r"(?P<STRING>\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*')|"
    r"(?P<IDENT>[A-Za-z_][A-Za-z0-9_]*)|"
    r"(?P<OP>==|!=|<=|>=|&&|\|\||[+\-*/%<>=!])|"
    r"(?P<PUNCT>[(){},;])"
)


def lex(source: str) -> list[Token]:
    out, pos, line, col = [], 0, 1, 1
    while pos < len(source):
        match = _TOKEN.match(source, pos)
        if not match:
            raise BloodError(f"Unexpected character at line {line}, column {col}.")
        kind, value = match.lastgroup, match.group()
        if kind == "NEWLINE":
            line, col = line + 1, 1
        else:
            if kind not in ("SPACE", "COMMENT"):
                out.append(Token(kind, value, line, col))
            col += len(value)
        pos = match.end()
    out.append(Token("EOF", "", line, col))
    return out


class Parser:
    def __init__(self, tokens):
        self.tokens, self.i = tokens, 0

    def peek(self):
        return self.tokens[self.i]

    def take(self):
        t = self.peek()
        self.i += 1
        return t

    def accept(self, value):
        if self.peek().value == value:
            return self.take()
        return None

    def expect(self, value):
        t = self.accept(value)
        if not t:
            p = self.peek()
            raise BloodError(f"Expected '{value}' at line {p.line}, column {p.col}.")
        return t

    def ident(self):
        t = self.peek()
        if t.kind != "IDENT":
            raise BloodError(f"Expected a name at line {t.line}, column {t.col}.")
        return self.take().value

    def program(self, closing=False):
        body = []
        while self.peek().kind != "EOF" and not (closing and self.peek().value == "}"):
            body.append(self.statement())
        if closing:
            self.expect("}")
        return body

    def block(self):
        self.expect("{")
        return self.program(True)

    def statement(self):
        t = self.peek()
        if self.accept("let"):
            name = self.ident()
            self.expect("=")
            value = self.expression()
            self.accept(";")
            return ("let", name, value)
        if self.accept("print"):
            value = self.expression()
            self.accept(";")
            return ("print", value)
        if self.accept("if"):
            self.expect("(")
            cond = self.expression()
            self.expect(")")
            yes = self.block()
            no = self.block() if self.accept("else") else []
            return ("if", cond, yes, no)
        if self.accept("while"):
            self.expect("(")
            cond = self.expression()
            self.expect(")")
            return ("while", cond, self.block())
        if self.accept("fn"):
            name = self.ident()
            self.expect("(")
            params = []
            if self.peek().value != ")":
                params.append(self.ident())
                while self.accept(","):
                    params.append(self.ident())
            self.expect(")")
            if len(set(params)) != len(params):
                raise BloodError("Function parameters must be unique.")
            return ("fn", name, params, self.block())
        if self.accept("return"):
            value = self.expression()
            self.accept(";")
            return ("return", value)
        if t.kind == "IDENT" and self.tokens[self.i + 1].value == "=":
            name = self.take().value
            self.expect("=")
            value = self.expression()
            self.accept(";")
            return ("set", name, value)
        expr = self.expression()
        self.accept(";")
        return ("expr", expr)

    def expression(self, min_prec=0):
        left = self.prefix()
        prec = {"||": 1, "&&": 2, "==": 3, "!=": 3, "<": 4, "<=": 4,
                ">": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6}
        while True:
            op = self.peek().value
            if op == "(":
                if 8 < min_prec:
                    break
                self.take()
                args = []
                if self.peek().value != ")":
                    args.append(self.expression())
                    while self.accept(","):
                        args.append(self.expression())
                self.expect(")")
                left = ("call", left, args)
                continue
            p = prec.get(op, -1)
            if p < min_prec:
                break
            self.take()
            right = self.expression(p + 1)
            left = ("bin", op, left, right)
        return left

    def prefix(self):
        t = self.take()
        if t.value in ("-", "!"):
            return ("unary", t.value, self.expression(7))
        if t.value == "(":
            value = self.expression()
            self.expect(")")
            return value
        if t.kind == "NUMBER":
            if len(t.value) > 18:
                raise BloodError(f"Number is too large at line {t.line}, column {t.col}.")
            return ("literal", float(t.value) if "." in t.value else int(t.value))
        if t.kind == "STRING":
            try:
                return ("literal", json.loads(t.value) if t.value.startswith('"')
                        else bytes(t.value[1:-1], "utf-8").decode("unicode_escape"))
            except Exception:
                raise BloodError(f"Invalid string at line {t.line}, column {t.col}.")
        if t.kind == "IDENT":
            if t.value in ("true", "false", "null"):
                return ("literal", {"true": True, "false": False, "null": None}[t.value])
            return ("name", t.value)
        raise BloodError(f"Expected an expression at line {t.line}, column {t.col}.")


class Env:
    def __init__(self, parent=None):
        self.values, self.parent = {}, parent

    def get(self, name):
        if name in self.values:
            return self.values[name]
        if self.parent:
            return self.parent.get(name)
        raise BloodError(f"Unknown name '{name}'.")

    def assign(self, name, value):
        if name in self.values:
            self.values[name] = value
            return
        if self.parent and self.parent.has(name):
            self.parent.assign(name, value)
            return
        raise BloodError(f"Cannot assign to undeclared name '{name}'.")

    def has(self, name):
        return name in self.values or bool(self.parent and self.parent.has(name))


@dataclass
class Function:
    params: list[str]
    body: list
    closure: Env


class ReturnSignal(Exception):
    def __init__(self, value):
        self.value = value


class Runtime:
    def __init__(self):
        self.steps, self.output, self.depth = 0, [], 0
        self.global_env = Env()

    def tick(self):
        self.steps += 1
        if self.steps > MAX_STEPS:
            raise BloodError(f"Execution limit reached ({MAX_STEPS} steps).")

    def truth(self, value):
        return bool(value)

    def eval(self, node, env):
        self.tick()
        kind = node[0]
        if kind == "literal":
            return node[1]
        if kind == "name":
            return env.get(node[1])
        if kind == "unary":
            value = self.eval(node[2], env)
            if node[1] == "!":
                return not self.truth(value)
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                raise BloodError("Unary '-' requires a number.")
            return -value
        if kind == "bin":
            op, left_node, right_node = node[1:]
            left = self.eval(left_node, env)
            if op == "&&" and not self.truth(left):
                return False
            if op == "||" and self.truth(left):
                return True
            right = self.eval(right_node, env)
            try:
                if op in ("+", "-", "*", "/", "%"):
                    if op == "+" and isinstance(left, str) and isinstance(right, str):
                        joined = left + right
                        if len(joined) > MAX_OUTPUT:
                            raise BloodError("String length limit reached.")
                        return joined
                    if (isinstance(left, bool) or isinstance(right, bool) or
                        not isinstance(left, (int, float)) or not isinstance(right, (int, float))):
                        raise BloodError(f"Operator '{op}' requires numbers (or two strings for '+').")
                    if op in ("/", "%") and right == 0:
                        raise BloodError("Division by zero.")
                    value = left + right if op == "+" else left - right if op == "-" else left * right if op == "*" else left / right if op == "/" else left % right
                    if isinstance(value, int) and value.bit_length() > 256:
                        raise BloodError("Numeric magnitude limit reached.")
                    if isinstance(value, float) and not math.isfinite(value):
                        raise BloodError("Numeric magnitude limit reached.")
                    return value
                if op == "==": return left == right
                if op == "!=": return left != right
                if op == "<": return left < right
                if op == "<=": return left <= right
                if op == ">": return left > right
                if op == ">=": return left >= right
                if op == "&&": return self.truth(left) and self.truth(right)
                if op == "||": return self.truth(left) or self.truth(right)
            except TypeError:
                raise BloodError(f"Operator '{op}' received incompatible values.")
        if kind == "call":
            callee = self.eval(node[1], env)
            args = [self.eval(arg, env) for arg in node[2]]
            if not isinstance(callee, Function):
                raise BloodError("Only Blood functions can be called.")
            if len(args) != len(callee.params):
                raise BloodError(f"Function expects {len(callee.params)} argument(s).")
            if self.depth >= MAX_DEPTH:
                raise BloodError("Function recursion limit reached.")
            local = Env(callee.closure)
            local.values.update(zip(callee.params, args))
            self.depth += 1
            try:
                self.exec_block(callee.body, local)
            except ReturnSignal as signal:
                return signal.value
            finally:
                self.depth -= 1
            return None
        raise BloodError("Invalid expression node.")

    def exec_block(self, body, env):
        for stmt in body:
            self.tick()
            kind = stmt[0]
            if kind == "let":
                if stmt[1] in env.values:
                    raise BloodError(f"'{stmt[1]}' is already declared in this scope.")
                env.values[stmt[1]] = self.eval(stmt[2], env)
            elif kind == "set":
                env.assign(stmt[1], self.eval(stmt[2], env))
            elif kind == "print":
                value = self.eval(stmt[1], env)
                self.output.append("null" if value is None else str(value).lower() if isinstance(value, bool) else str(value))
                if sum(len(x) for x in self.output) > MAX_OUTPUT:
                    raise BloodError("Output limit reached.")
            elif kind == "if":
                branch = stmt[2] if self.truth(self.eval(stmt[1], env)) else stmt[3]
                self.exec_block(branch, Env(env))
            elif kind == "while":
                while self.truth(self.eval(stmt[1], env)):
                    self.exec_block(stmt[2], Env(env))
                    self.tick()
            elif kind == "fn":
                env.values[stmt[1]] = Function(stmt[2], stmt[3], env)
            elif kind == "return":
                raise ReturnSignal(self.eval(stmt[1], env))
            elif kind == "expr":
                self.eval(stmt[1], env)
            else:
                raise BloodError("Unknown statement.")
 
    def run(self, source):
        if not isinstance(source, str) or not source.strip():
            raise BloodError("Enter Blood source code first.")
        if len(source) > MAX_SOURCE:
            raise BloodError(f"Source is limited to {MAX_SOURCE} characters.")
        try:
            tokens = lex(source)
            program = Parser(tokens).program()
            try:
                self.exec_block(program, self.global_env)
            except ReturnSignal:
                raise BloodError("'return' can only be used inside a function.")
        except RecursionError:
            raise BloodError("Nesting or function recursion limit reached.")
        return {"ok": True, "output": self.output, "steps": self.steps,
                "variables": {k: v for k, v in self.global_env.values.items()
                              if not isinstance(v, Function)}}


def run(source):
    return Runtime().run(source)
