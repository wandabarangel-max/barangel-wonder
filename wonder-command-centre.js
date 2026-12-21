/* Wonder AI Command Centre — keeps the original AI at the heart of the experience. */
(function () {
  'use strict';
  const BW = window.BW;
  if (!BW || !BW.views || !BW.views.home) return;
  const originalShow = BW.views.home.show;
  BW.views.home.show = async function () {
    await originalShow.apply(this, arguments);
    const hero = BW.$('#v-home .hero');
    if (!hero || BW.$('#wonder-command-centre')) return;
    hero.insertAdjacentHTML('afterend', `
      <section class="wonder-command" id="wonder-command-centre" aria-labelledby="wonder-command-title">
        <div class="wonder-command-head">
          <div><span class="wonder-command-kicker">THE INTELLIGENCE AT THE HEART OF barANGEL</span>
          <h2 id="wonder-command-title">Wonder AI</h2>
          <p>Think. Research. Learn. Design. Create. Build.</p></div>
          <span class="wonder-command-seal" aria-hidden="true">✦</span>
        </div>
        <form class="wonder-command-form" id="wonder-command-form">
          <label class="sr-only" for="wonder-command-input">Ask Wonder AI</label>
          <textarea id="wonder-command-input" rows="2" placeholder="What shall we discover, understand, design or create?"></textarea>
          <button class="wonder-command-submit" type="submit">Ask Wonder AI <span aria-hidden="true">↗</span></button>
        </form>
        <div class="wonder-command-actions" aria-label="Start with a capability">
          <button type="button" data-wonder-prompt="Research this topic from first principles. Explain the evidence, current developments and practical opportunities: ">Research</button>
          <button type="button" data-wonder-prompt="Teach me this subject from first principles with examples and a short quiz: ">Learn</button>
          <button type="button" data-wonder-prompt="Help me develop this idea into an engineering concept, with requirements, calculations, risks and a test plan: ">Invent</button>
          <button type="button" data-wonder-prompt="Help me create an original barAngel visual or cinematic concept for: ">Create</button>
          <button type="button" data-wonder-go="agents">AI agents</button>
          <button type="button" data-wonder-go="studio">Image & video studio</button>
        </div>
        <div class="wonder-command-foot"><span>One intelligence · Connected worlds</span><button type="button" data-wonder-go="wonder">Open full Wonder AI workspace →</button></div>
      </section>`);
    const panel = BW.$('#wonder-command-centre');
    const form = BW.$('#wonder-command-form', panel);
    const input = BW.$('#wonder-command-input', panel);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const prompt = input.value.trim();
      if (!prompt) { input.focus(); return; }
      BW.ask(prompt);
    });
    panel.addEventListener('click', e => {
      const promptButton = e.target.closest('[data-wonder-prompt]');
      const goButton = e.target.closest('[data-wonder-go]');
      if (promptButton) {
        input.value = promptButton.dataset.wonderPrompt;
        input.focus();
      }
      if (goButton) BW.go(goButton.dataset.wonderGo);
    });
  };
})();