# Portable backend image: Render, Hugging Face Docker Spaces, or Ubuntu Docker.
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir -p runtime/uploads
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["sh", "-c", "gunicorn app:app --workers 1 --threads 8 --timeout 600 --bind 0.0.0.0:${PORT:-8000}"]
