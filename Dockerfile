FROM node:24-alpine

WORKDIR /app

RUN npm i -g serve

COPY dist ./dist

EXPOSE 3030

CMD ["serve", "-n", "-s", "dist", "-l", "3030"]
