FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd -r -u 1000 pharma && chown -R pharma:pharma /app
USER pharma

CMD ["python", "src/main.py"]
