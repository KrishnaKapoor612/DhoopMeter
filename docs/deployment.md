# Running and deployment
![Runtime boundary](diagrams/deployment.svg)
Latest application is local. The earlier telemetry stack and alert Lambda were deployed during development, not reverified in this packaging session.

## Local
Use root local_server.py (8000) or sns_server.py (8001). The latter registers the SNS route. Configure .env and AWS CLI/SDK credential provider chain; never package credentials. Guards reject chargeable actions on non-loopback hosts. Development server is not production hosting.

## Original SAM stack
1. Inspect AWS identity and region.
2. Run python scripts/prepare_lambda.py. The allowlist includes only src/api/backend.py, src/core/engine.py, src/data/forecast.py and package initializers. No dataset, cert or local environment shipped.
3. Run sam validate --lint --template-file infrastructure/template.yaml; sam build --template-file infrastructure/template.yaml; sam deploy --guided when ready. CodeUri is lambda_src/ relative to infrastructure and handler src.api.backend.handler.
4. Inspect stack output, topic rule and matching DynamoDB record. Configure updated local DHOOP_API_URL and DHOOP_IOT_ENDPOINT.
5. SNS and EventBridge are separate integrations outside this template. Alert handler src.services.alerts.handler requires forecast and engine modules and SNS permissions/topic. No new alert deployment is performed.

Earlier Amplify hosting does not deploy later Flask routes. Production requires secured backend hosting, cost limits, CORS and end-to-end validation. No S3 dataset or new CDN added. No new deployment performed.
