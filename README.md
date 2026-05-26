# Notes — Docker + Kubernetes (backend + frontend)

Учебный деплой: приложение заметок с **Node.js API**, **статическим фронтом (nginx)** и **PostgreSQL** в namespace `notes`.

| Компонент | Технологии |
|-----------|------------|
| Backend | Express, `pg`, порт 8000 |
| Frontend | HTML/JS + nginx, прокси `/api` на backend |
| БД | PostgreSQL 16 (StatefulSet) |
| Оркестрация | Dockerfiles + манифесты в `k8s/` (Deployments, Services, Ingress) |

## Структура

```
backend/     — API и Dockerfile
frontend/    — UI и Dockerfile
k8s/         — манифесты Kubernetes
```

## Запуск

### minikube

```bash
minikube start
minikube addons enable ingress

eval $(minikube docker-env)
docker build -t notes-backend:1.0 ./backend
docker build -t notes-frontend:1.0 ./frontend

kubectl apply -f k8s/
kubectl -n notes get pods -w

echo "$(minikube ip) notes.local" | sudo tee -a /etc/hosts
# открыть http://notes.local
```

## kind

```bash
kind create cluster

docker build -t notes-backend:1.0 ./backend
docker build -t notes-frontend:1.0 ./frontend
kind load docker-image notes-backend:1.0
kind load docker-image notes-frontend:1.0

kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl -n ingress-nginx wait --for=condition=ready pod -l app.kubernetes.io/component=controller --timeout=120s

kubectl apply -f k8s/
```

## Удалить

```bash
kubectl delete namespace notes
```
