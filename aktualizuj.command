#!/bin/zsh
# Hollowdeep: the macOS twin of aktualizuj.bat. Brings this folder up to date with GitHub (main) and tags new versions.
# Double-click it in Finder. It never deletes or overwrites your own changes: with any local change it stops.

fail() {
  echo
  echo " BŁĄD: git nie dokończył aktualizacji. Twoje pliki nie zostały nadpisane."
  echo " Wklej Claude'owi to, co jest powyżej."
  return 1
}

update() {
  echo
  echo " == Hollowdeep: aktualizacja z GitHuba =="
  echo
  if ! git --version >/dev/null 2>&1; then
    echo " Nie widzę programu git. Wpisz w Terminalu: xcode-select --install"
    return 1
  fi

  # 1. stop on any local change (nothing gets lost)
  local dirty
  dirty=$(git status --porcelain) || { fail; return 1; }
  if [[ -n $dirty ]]; then
    echo " STOP: w folderze są zmiany, których nie ma na GitHubie:"
    echo
    print -r -- "$dirty"
    echo
    echo " Nic nie zmieniłem. Wklej Claude'owi powyższą listę."
    return 1
  fi

  # 2. main, then fast-forward only (no merge commits, no conflicts)
  local br old new
  br=$(git rev-parse --abbrev-ref HEAD)
  if [[ $br != main ]]; then
    echo " Przełączam z gałęzi $br na main..."
    git checkout main || { fail; return 1; }
  fi
  old=$(git rev-parse --short HEAD)
  git pull --ff-only origin main || { fail; return 1; }
  new=$(git rev-parse --short HEAD)
  echo
  if [[ $old == $new ]]; then echo " Bez zmian: już aktualne."; else echo " Zaktualizowano: $old -> $new"; fi

  # 3. tags: every commit on GitHub's main whose message starts with vX.YY.ZZ: gets that tag; only the new tags are pushed
  local hash word rest tag
  local -a tagged
  git log -n 300 --format='%h %s' origin/main | while read -r hash word rest; do
    [[ $word =~ '^v[0-9]\.[0-9][0-9]\.[0-9][0-9]:$' ]] || continue
    tag=${word%:}
    git rev-parse -q --verify "refs/tags/$tag" >/dev/null 2>&1 && continue
    git tag "$tag" "$hash" && { echo " Nowy tag: $tag ($hash)"; tagged+=("refs/tags/$tag"); }
  done
  if (( $#tagged )); then
    if git push -q origin $tagged; then
      echo " Tagi wysłane na GitHuba."
    else
      echo " UWAGA: tagi są tylko lokalnie, GitHub ich nie przyjął. Wklej to Claude'owi."
    fi
  fi

  # 4. what you have now
  local ver
  ver=$(sed -n "s/^const VERSION *= *'\([^']*\)'.*/\1/p" src/00_header.js)
  echo
  echo " Wersja w folderze: $ver"
  echo " Gra:   dist/hollowdeep.html"
  echo " Codex: dist/hollowdeep-wiki.html"
  echo " Co nowego: patchnotes/v$ver.md"
}

# One block, read whole before it runs: git pull may replace this file while it is running.
{
  cd "${0:A:h}" || exit 1
  update
  code=$?
  echo
  [[ -t 0 ]] && read -r "?Naciśnij Enter, aby zakończyć."
  exit $code
}
