from fastapi import FastAPI


app = FastAPI(title="Helpreader API")


@app.get("/api")
def read_welcome() -> dict[str, str]:
    return {"message": "Welcome to Helpreader!"}
