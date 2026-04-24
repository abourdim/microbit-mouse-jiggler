# Pushing to GitHub

Unzip this package, then from inside the folder:

```bash
git init -b main
git add .
git commit -F COMMIT_MSG.txt
```

Then pick one of the two paths below.

## Option A — GitHub CLI (easiest)

```bash
gh repo create microbit-mouse-jiggler --public --source=. --push
```

## Option B — Plain git

1. Create an empty repo on github.com named `microbit-mouse-jiggler`
   (no README, no license, no .gitignore — this package already has them).
2. Then:

```bash
git remote add origin git@github.com:workshop-diy/microbit-mouse-jiggler.git
git push -u origin main
```

## After pushing

You can import the repo directly in MakeCode:

1. makecode.microbit.org → **Import** → **Import URL**
2. Paste your GitHub repo URL.
3. Flash to a micro:bit v2, pair as Bluetooth mouse, enjoy.

## Optional — remove the commit helper before pushing

`COMMIT_MSG.txt` and `PUSH.md` are only useful once. If you want a clean
repo:

```bash
git rm COMMIT_MSG.txt PUSH.md
git commit --amend --no-edit
```
