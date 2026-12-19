---
title: Skin lesion research
section: research
order: 3
tracks: [vision]
summary: Two separate studies on seven-class dermatoscopy images, both built so that no lesion appears in more than one split, and both reported honestly when the main idea did not work.
role: Solo researcher
team: Solo, with my thesis supervisor
period: '2026'
stack: [PyTorch, timm, ConvNeXt-V2, PanDerm-L, DINOv3, LoRA, scikit-learn, SciPy]
links: []
visual: { kind: figure, text: '80.61%', alt: '80.61% macro F1, LoRA-tuned PanDerm-L, five folds' }
boundary: Both studies are mine. The code and the figures stay private until the thesis defense and the manuscript submission.
diagram: skin
---

## Undergraduate thesis

Can clinical metadata (age, sex, lesion location) help an image model? On HAM10000, split 64/16/20 with no lesion shared across splits, I trained ConvNeXt-V2-Tiny with a small metadata network. Adding metadata naively made the model worse by 2.65 points of F1. A direct skip path for the image features only brought it back to the image-only result. Masking the lesion itself confirmed that the melanoma predictions depend on the lesion pixels. The manuscript is with my supervisor.

## Independent study

Does fusing a CNN with a dermatology foundation model beat either one? I pre-registered the hypotheses, used five-fold cross-validation grouped by lesion, and locked an external test set (BCN20000) before looking at results.

The fusion idea did not hold up. Fine-tuning the foundation model PanDerm-L with LoRA did best on both: **80.61% macro F1** across the five folds, and **50.95%** on the external set, 10.72 points above the CNN baseline. The manuscript is in preparation.

## What I learned

A naive fusion can quietly collapse to one input. Permutation tests and a look at the weights showed it, and a two-stage warm start fixed it. Checking that a pretrained model never saw the test images is part of the evaluation, not an afterthought.
