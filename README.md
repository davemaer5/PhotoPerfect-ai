# PhotoPerfect AI — Android PWA package

A mobile-first photo editing app with Precision and Creative modes.

## Quick start (Docker)
1. Copy `env.sample` to `.env`.
2. Set `OPENAI_API_KEY` to your private API key.
3. Confirm `IMAGE_MODEL` is available to your API account.
4. Run:

```bash
docker compose up --build
```

Open http://localhost:8000. Check http://localhost:8000/health.

## Android installation
Deploy the container to an HTTPS host, set the API key as a server secret, then open the deployed URL in Chrome on Android and choose **Install app** / **Add to Home screen**. See `INSTALL-ANDROID.txt`.

## Hosting
`render.yaml` provides a Docker web service configuration. Set `OPENAI_API_KEY` as a secret in the hosting dashboard; never commit it.

## API
The backend posts the uploaded image and prompt to the OpenAI Images API edit endpoint. Model availability and request requirements may change; configure `IMAGE_MODEL` to a model enabled for your account.

## Limitations
This is a PWA installation package, not a compiled/signed APK. A PWA requires HTTPS for installation. Precision instructions improve adherence but do not guarantee pixel-perfect preservation. Image generation is subject to provider policies and safeguards.
