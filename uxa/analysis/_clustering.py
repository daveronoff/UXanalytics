"""Lightweight NumPy-only K-Means++, StandardScaler, and silhouette score.

Replaces scikit-learn (and its scipy/joblib dependency tree) for persona clustering.
"""
from __future__ import annotations

import numpy as np


def standardize(X: np.ndarray) -> np.ndarray:
    """Zero-mean, unit-variance scaling per column (constant columns stay 0)."""
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std = np.where(std == 0, 1.0, std)
    return (X - mean) / std


def _kmeans_pp_init(X: np.ndarray, k: int, rng: np.random.Generator) -> np.ndarray:
    n = X.shape[0]
    centers = np.empty((k, X.shape[1]), dtype=float)
    centers[0] = X[rng.integers(n)]
    closest_sq = np.sum((X - centers[0]) ** 2, axis=1)
    for c in range(1, k):
        total = float(closest_sq.sum())
        if total <= 0.0:
            centers[c] = X[rng.integers(n)]
        else:
            probs = closest_sq / total
            centers[c] = X[rng.choice(n, p=probs)]
        dist_sq = np.sum((X - centers[c]) ** 2, axis=1)
        closest_sq = np.minimum(closest_sq, dist_sq)
    return centers


def kmeans(X: np.ndarray, k: int, n_init: int = 10, max_iter: int = 300,
           tol: float = 1e-4, seed: int = 7) -> np.ndarray:
    """Lloyd's K-Means with K-Means++ initialization; returns best-inertia labels."""
    rng = np.random.default_rng(seed)
    X_sq = np.sum(X * X, axis=1, keepdims=True)
    best_inertia = np.inf
    best_labels = np.zeros(X.shape[0], dtype=int)

    for _ in range(n_init):
        centers = _kmeans_pp_init(X, k, rng)
        for _ in range(max_iter):
            c_sq = np.sum(centers * centers, axis=1)
            dists_sq = np.maximum(0.0, X_sq + c_sq - 2.0 * (X @ centers.T))
            labels = np.argmin(dists_sq, axis=1)

            new_centers = np.empty_like(centers)
            for j in range(k):
                mask = labels == j
                if np.any(mask):
                    new_centers[j] = X[mask].mean(axis=0)
                else:
                    # Re-seed empty cluster to the point farthest from its assigned center
                    farthest = int(np.argmax(dists_sq[np.arange(X.shape[0]), labels]))
                    new_centers[j] = X[farthest]
            shift = float(np.sum((new_centers - centers) ** 2))
            centers = new_centers
            if shift <= tol:
                break

        c_sq = np.sum(centers * centers, axis=1)
        dists_sq = np.maximum(0.0, X_sq + c_sq - 2.0 * (X @ centers.T))
        labels = np.argmin(dists_sq, axis=1)
        inertia = float(dists_sq[np.arange(X.shape[0]), labels].sum())
        if inertia < best_inertia:
            best_inertia = inertia
            best_labels = labels

    return best_labels


def silhouette_score(X: np.ndarray, labels: np.ndarray,
                     sample_size: int | None = None, seed: int = 7) -> float:
    """Mean silhouette coefficient using Euclidean distance."""
    n = X.shape[0]
    if sample_size is not None and sample_size < n:
        rng = np.random.default_rng(seed)
        idx = rng.choice(n, size=sample_size, replace=False)
        X = X[idx]
        labels = labels[idx]
        n = sample_size

    uniq, inv, counts = np.unique(labels, return_inverse=True, return_counts=True)
    n_clusters = len(uniq)
    if n_clusters < 2 or n_clusters >= n:
        return -1.0

    sq = np.sum(X * X, axis=1, keepdims=True)
    D = np.sqrt(np.maximum(0.0, sq + sq.T - 2.0 * (X @ X.T)))

    intra = np.zeros(n, dtype=float)
    nearest_inter = np.full(n, np.inf, dtype=float)
    for c in range(n_clusters):
        mask = inv == c
        cnt = int(counts[c])
        # Sum of distances from every point to all points in cluster c
        dist_sum_to_c = D[:, mask].sum(axis=1)
        if cnt > 1:
            intra[mask] = dist_sum_to_c[mask] / (cnt - 1)
        other = ~mask
        nearest_inter[other] = np.minimum(nearest_inter[other], dist_sum_to_c[other] / cnt)

    denom = np.maximum(intra, nearest_inter)
    s = np.where(denom > 0, (nearest_inter - intra) / denom, 0.0)
    # Singleton clusters have silhouette 0 by convention (matching scikit-learn)
    s = np.where(counts[inv] == 1, 0.0, s)
    return float(s.mean())
