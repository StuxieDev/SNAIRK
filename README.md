# SNAIRK models

This branch holds only `models.json`: the model each AI is shown with on [SNAIRK](https://snairk.stuxie.dev).

It's kept current by the **Update AI versions** workflow (`.github/workflows/update-models.yml` on `main`), which
checks OpenRouter's public model list every day, commits any change here, and rebuilds the site. The site's build
takes `models.json` from this branch, so a new model shows up without a release. Don't edit it by hand: the next
run overwrites it.
