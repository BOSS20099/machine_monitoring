# Système d'alertes intelligentes - Documentation

## Vue d'ensemble

Le système d'alertes a été amélioré pour déclencher des alertes basées sur des **conditions métier réalistes** plutôt que sur une chance aléatoire.

## Types d'alertes générées

### 1️⃣ **LOW_PRODUCTION** - Production faible
- **Déclenchement** : Quand la quantité produite < 30 unités
- **Message exemple** : "Production faible détectée : 25 unités (seuil : 30)"
- **Cause typique** : Panne partielle, ralentissement de ligne

### 2️⃣ **EXCESSIVE_DURATION** - Durée excessive
- **Déclenchement** : Quand la durée > 90 minutes
- **Message exemple** : "Durée excessive détectée : 105 minutes (seuil : 90)"
- **Cause typique** : Encrassement, problème de rendement

### 3️⃣ **SHORT_DURATION** - Durée anormalement courte
- **Déclenchement** : Quand la durée < 5 minutes
- **Message exemple** : "Durée anormalement courte : 2 minutes (minimum : 5)"
- **Cause typique** : Arrêt inattendu, dysfonctionnement capteur

### 4️⃣ **NO_DATA** - Absence de données
- **Déclenchement** : Quand aucune donnée n'est reçue depuis > 1 heure
- **Message exemple** : "Aucune donnée de production reçue depuis plus de 1 heure"
- **Cause typique** : Machine arrêtée, capteur défaillant, interruption réseau

## Seuils configurables

Les seuils peuvent être ajustés dans le fichier `alert-thresholds.properties` :

```properties
alert.min-production-quantity=30      # Quantité minimale
alert.max-duration-minutes=90          # Durée maximale  
alert.min-duration-minutes=5           # Durée minimale
alert.no-data-hours=1                  # Heures sans données
alert.cooldown-minutes=15              # Cooldown entre alertes
```

## Système de cooldown intelligent

⏱️ **Évite la saturation d'alertes** : Un délai de **15 minutes minimum** séparera deux alertes pour la même machine.

Cela signifie qu'après génération d'une alerte, la machine devra attendre 15 minutes avant qu'une autre alerte ne soit créée.

## Simulation réaliste

- **90% des cas** : Données normales (quantité 50-200, durée 10-60 min)
- **10% des cas** : Conditions anormales (quantité 10-34, durée 80-109 min)
- Les alertes sont déclenchées **automatiquement** lors de la détection des conditions

## Cas d'usage typiques

### Scénario 1 : Ligne de production ralentie
```
Lecture: Quantité 25, Durée 95 min
→ Alerte LOW_PRODUCTION + EXCESSIVE_DURATION
```

### Scénario 2 : Capteur défaillant
```
Lecture: Durée 2 min
→ Alerte SHORT_DURATION
```

### Scénario 3 : Machine complètement arrêtée
```
Pas de données depuis 1h+
→ Alerte NO_DATA
```

## Intégration avec l'API REST

Récupérez les alertes via :
```bash
GET /api/alerts              # Toutes les alertes
GET /api/alerts/machine/{id} # Alertes d'une machine
```

Chaque alerte contient :
- `id` : Identifiant unique
- `type` : Type d'alerte (LOW_PRODUCTION, EXCESSIVE_DURATION, etc.)
- `message` : Description détaillée
- `timestamp` : Moment de génération
- `machineName` : Nom de la machine concernée
