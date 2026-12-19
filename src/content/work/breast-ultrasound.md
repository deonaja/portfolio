---
title: Breast ultrasound classification
section: research
order: 2
tracks: [vision]
summary: A published benchmark of five pretrained CNNs on breast ultrasound images, built alongside Lumira AI, a screening app where doctors review the model and correct it.
role: 2nd author and front-end intern
team: Six authors, HUMIC Engineering Research Center
period: Sep–Nov 2025 · published Jul 2026
stack: [ResNet50, Transfer learning, Vue 3, Vite, Tailwind CSS, HTML5 Canvas, Konva.js, Supabase]
links:
  - { label: Paper (IEEE ICoICT 2026), href: 'https://doi.org/10.1109/ICoICT71118.2026.11664770' }
visual: { kind: figure, text: 90.29%, alt: 90.29 percent accuracy }
boundary: The first author, Gena Darma, led the training code. My part of the paper was the literature review and the ultrasound data taxonomy. In Lumira AI I owned the Figma flows, the admin, doctor and patient dashboards, the login flow and the Tailwind migration; the image canvas was designed together with the team.
diagram: ultrasound
---

## The study

We combined two public datasets, BUSI and Mendeley, into 1,030 ultrasound images in three classes: benign, malignant and normal. Images were resized to 224 by 224, cleaned with a 3 by 3 median filter to reduce speckle noise, and lightly augmented. Five ImageNet-pretrained CNNs were fine-tuned on the same stratified 80/10/10 split: VGG16, VGG19, InceptionV3, Xception and ResNet50.

## Results

ResNet50 did best: **90.29% accuracy, 90.48% precision, 90.29% recall and 88.74% F1**, ahead of VGG19 (87.58% F1) and Xception (86.51% F1). The paper is published in the 2026 14th IEEE ICoICT and indexed by Scopus.

## The app around it

Lumira AI lets a doctor compare the original ultrasound with the model’s Grad-CAM heatmap, mark the lesion as normal, benign or malignant, and save that correction back as new training data. I built the role-based dashboards that frame that work.

## What I would do next

Report results on a held-out set from a different hospital, since a single combined dataset can flatter a model, and show per-class recall next to accuracy, because the normal class is small.
