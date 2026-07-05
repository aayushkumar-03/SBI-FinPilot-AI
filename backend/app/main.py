import logging

# Configure logging early so import-time logs are captured
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger('finpilot')

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router

app = FastAPI(
    title='SBI FinPilot AI Backend',
    description='FastAPI backend for agentic banking with Firestore and Gemini integration.',
    version='0.1.0',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.middleware('http')
async def log_requests(request: Request, call_next):
    logger.info('%s %s', request.method, request.url.path)
    response = await call_next(request)
    return response


app.include_router(router, prefix='/api')


@app.get('/')
def root():
    return {'status': 'ok', 'service': 'SBI FinPilot AI backend'}
