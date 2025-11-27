# Resume-AI Docker Setup

## Build the Docker image

```bash
docker build -t resume-ai:latest .
```

## Run with docker-compose

First, create a `.env.docker` file with your API key:
```
GEMINI_API_KEY=your_api_key_here
```

Then run:
```bash
docker-compose up -d
```

The app will be available at `http://localhost:3000`

## Run with Docker directly

```bash
docker run -d \
  --name resume-ai \
  -p 3000:3000 \
  -e GEMINI_API_KEY=your_api_key_here \
  resume-ai:latest
```

## View logs

```bash
docker-compose logs -f resume-ai
# or
docker logs -f resume-ai
```

## Stop containers

```bash
docker-compose down
# or
docker stop resume-ai
docker rm resume-ai
```

## For development

To use docker-compose for development with hot reload:

```bash
docker-compose -f docker-compose.dev.yml up
```

This mounts the source code and runs `npm run dev` instead.
