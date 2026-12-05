
# ============================================
# STAGE 1: BUILD STAGE
# ============================================
FROM python:3.12-slim AS builder

WORKDIR /build

# Create isolated Python environment
RUN python -m venv /opt/venv

ENV PATH="/opt/venv/bin:$PATH"

# Install application dependencies
COPY requirements.txt .

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt


# ============================================
# STAGE 2: PRODUCTION RUNTIME STAGE
# ============================================
FROM python:3.12-slim AS production

WORKDIR /app

# Python runtime optimizations
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PATH="/opt/venv/bin:$PATH"

# Copy only the virtual environment from builder
COPY --from=builder /opt/venv /opt/venv

# Copy application source code
COPY app.py .
COPY templates/ ./templates/
COPY static/ ./static/

# Create non-root user
RUN useradd --create-home --shell /usr/sbin/nologin appuser \
    && chown -R appuser:appuser /app

# Run application as non-root user
USER appuser

# Application port
EXPOSE 7000

# Production server
CMD ["gunicorn", \
     "--bind", "0.0.0.0:7000", \
     "--workers", "2", \
     "--access-logfile", "-", \
     "--error-logfile", "-", \
     "app:app"]
