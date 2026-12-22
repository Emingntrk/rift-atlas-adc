# Rift Atlas — ADC

A responsive League of Legends ADC guide built with HTML, CSS and JavaScript. The interface is in Turkish.

## Features

- 173 searchable champion profiles in the bundled catalog.
- Starting items, core builds, situational items and rune pages.
- Role guidance and sourced matchup snapshots where available.
- Responsive layouts and reduced-motion support.

## Download

1. Open the repository on GitHub.
2. Select Code, then Download ZIP.
3. Extract the ZIP and open the extracted folder.

Alternatively, clone the repository with Git.

~~~sh
git clone https://github.com/Emingntrk/rift-atlas-adc.git
cd rift-atlas-adc
~~~

## Run locally

Install Node.js 20 or later. From the project folder, run.

~~~sh
node scripts/serve.mjs
~~~

Open http://127.0.0.1:4173 in your browser. Use Ctrl+C to stop the server. Opening index.html directly also displays the bundled guides, although local JSON loading requires the server.

## GitHub Pages

1. Open Settings → Pages in your own repository.
2. Under Build and deployment, choose Deploy from a branch.
3. Select the default branch and / (root), then Save.
4. Open the URL shown in Pages after deployment finishes.

## Tests

~~~sh
node --test tests/*.test.mjs
~~~

## Data

The bundled catalog is based on Riot Data Dragon 16.24.1. The site checks Data Dragon for new champions when online. Existing editorial guides are preserved. Other recommendations use class-based templates. Uncommon role selections are marked experimental.

Matchup percentages are displayed only for sourced snapshots or imported match data. They represent game win rates, not lane victories. Item availability and builds can change with patches.

The optional local collector accepts a private RIOT_API_KEY environment variable and a file of match IDs. Never commit an API key. See the scripts folder for usage.

## Credits

Champion artwork and game metadata belong to Riot Games. See [Riot Data Dragon](https://developer.riotgames.com/docs/lol). Matchup sources are linked in the interface. Role labels reference the [League of Graphs champion list](https://www.leagueofgraphs.com/champions).

This independent community project is not endorsed by Riot Games.
