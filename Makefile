# Peerow — build & push des images applicatives vers Docker Hub
#
# Usage typique :
#   make login DOCKERHUB_USER=moncompte
#   make build-push DOCKERHUB_USER=moncompte
#
# Avec tag de version :
#   make build-push DOCKERHUB_USER=moncompte TAG=1.0.0
#
# Frontend : VITE_API_URL vide = URLs relatives /api (reverse proxy ou alias « backend »).
# API sur un autre hôte au build : make build-frontend DOCKERHUB_USER=u TAG=latest VITE_API_URL=https://api.example.com
#
# Plateforme : par défaut linux/amd64 (VPS / Portainer x86). Sur Mac ARM, sans ce réglage Docker
# pousse une image arm64 → erreur « no matching manifest for linux/amd64 » sur le serveur.

.PHONY: help check-user login logout build build-backend build-frontend push push-backend push-frontend build-push

DOCKERHUB_USER ?=willelvire1

TAG ?= latest

# Cible CPU de l’image (obligatoire si le serveur n’est pas du même arch que la machine de build)
PLATFORM ?= linux/amd64

# Build-time : URL publique de l’API pour le bundle Vite (laisser vide si même origine / proxy Nginx → backend)
VITE_API_URL ?=

BACKEND_IMAGE := $(DOCKERHUB_USER)/peerow-backend
FRONTEND_IMAGE := $(DOCKERHUB_USER)/peerow-frontend

help:
	@echo "Peerow — Docker Hub"
	@echo ""
	@echo "Variables :"
	@echo "  DOCKERHUB_USER  (requis) namespace Docker Hub (utilisateur ou organisation)"
	@echo "  TAG             (défaut: $(TAG))"
	@echo "  PLATFORM        (défaut: $(PLATFORM)) — ex. linux/arm64 pour serveur ARM"
	@echo "  VITE_API_URL    (optionnel) ex. https://api.example.com — vide = relatif /api"
	@echo ""
	@echo "Cibles :"
	@echo "  make login              connexion Docker Hub (interactif)"
	@echo "  make build              build backend + frontend"
	@echo "  make push               push backend + frontend (build d’abord si besoin : make build push)"
	@echo "  make build-push         build puis push les deux images"
	@echo "  make build-backend      \$$DOCKERHUB_USER/peerow-backend:\$$TAG"
	@echo "  make build-frontend     \$$DOCKERHUB_USER/peerow-frontend:\$$TAG"
	@echo "  make push-backend / push-frontend"
	@echo "  make logout"

check-user:
	@if [ -z "$(DOCKERHUB_USER)" ]; then \
		echo "Erreur: définissez DOCKERHUB_USER (ex: make build DOCKERHUB_USER=moncompte)"; \
		exit 1; \
	fi

login:
	@if [ -z "$(DOCKERHUB_USER)" ]; then \
		echo "Erreur: make login DOCKERHUB_USER=moncompte"; \
		exit 1; \
	fi
	docker login -u "$(DOCKERHUB_USER)"

logout:
	docker logout

build: check-user build-backend build-frontend

build-backend: check-user
	docker build --platform "$(PLATFORM)" -t "$(BACKEND_IMAGE):$(TAG)" ./backend

build-frontend: check-user
	docker build --platform "$(PLATFORM)" \
		--build-arg "VITE_API_URL=$(VITE_API_URL)" \
		-t "$(FRONTEND_IMAGE):$(TAG)" \
		./frontend

push: check-user push-backend push-frontend

push-backend: check-user
	docker push "$(BACKEND_IMAGE):$(TAG)"

push-frontend: check-user
	docker push "$(FRONTEND_IMAGE):$(TAG)"

build-push: check-user build push
