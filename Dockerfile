# For Hugging Face Spaces (Docker SDK). Set the keys as Space "Secrets".
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PORT=7860
EXPOSE 7860
CMD ["gunicorn", "app:app", "--workers", "1", "--threads", "8", "--timeout", "180", "--bind", "0.0.0.0:7860"]
