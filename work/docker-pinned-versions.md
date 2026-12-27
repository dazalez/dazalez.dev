# Pin the versions used by the Docker image

Status: idea
Areas: deployment

The `Dockerfile` copies only `package.json` before `npm install`, so the image can get indirect dependencies that were never tested locally. `node:lts` and `nginx:alpine` also change over time.

Possible solution: copy `package-lock.json` too, use `npm ci` and pin the version of both base images.
