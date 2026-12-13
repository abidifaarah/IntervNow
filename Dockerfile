FROM node:18-alpine
WORKDIR /IntervNow-FullStack
COPY package*.json ./
RUN npm install

COPY . .
EXPOSE 5432
CMD npm run dev