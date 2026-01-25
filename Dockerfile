FROM nginx:alpine

# 정적 파일 복사
COPY . /usr/share/nginx/html

# 불필요한 파일 제거
RUN rm -rf /usr/share/nginx/html/.git \
           /usr/share/nginx/html/scripts \
           /usr/share/nginx/html/.vscode

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
