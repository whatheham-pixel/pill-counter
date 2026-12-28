# keep the test pictures where they can be read without signing in
set -e; cd "$GITHUB_WORKSPACE"; mkdir -p out; k=$1; b=app-test-$k; t=$(mktemp -d); cp -R out/. "$t"; rm -f "$t"/pill.apk
cd "$t"; git init -q -b $b; git add -A; git -c user.name=ci -c user.email=ci@users.noreply.github.com commit -qm "$GITHUB_SHA" --allow-empty
git push -qf "https://x-access-token:${GITHUB_TOKEN:-$(git -C "$GITHUB_WORKSPACE" config --get http.https://github.com/.extraheader | sed 's/.*basic //' | base64 -d | cut -d: -f2)}@github.com/$GITHUB_REPOSITORY.git" $b
