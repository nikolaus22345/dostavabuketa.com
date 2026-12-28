# dostavabuketa.com

Statični web bez ovisnosti, isti način rada kao dostavaborova. Narudžbu prima `api/narudzba.mjs` i šalje je e-mailom preko skripte `scripts/narudzbe.gs` na Google računu trgovine. Adresa skripte je na Vercelu u varijabli `NARUDZBE_URL` i ne smije u javni kod. Bez nje šalje FormSubmit, preko zamjenskog naziva iz `FORMSUBMIT_ALIAS`, ali može trajati dulje od minute. Ako slanje ne uspije, kupac dobije WhatsApp kao rezervu.

- `npm run build` gradi `dist/` i pada ako ima mrtvih poveznica, dvostrukih naslova ili predugih opisa
- `npm test` provjerava rokove dostave
- `npm run provjera` ispisuje što još nedostaje prije objave

| Što mijenjaš | Gdje |
|---|---|
| Telefon, podaci tvrtke, Google oznake, rokovi, zatvoreni dani | `src/config.mjs` |
| Buketi, cijene | `src/products.mjs` |
| Tekstovi četvrti, kvartova i bolnica | `src/places.mjs` |
| Prigode, ulazne stranice, savjeti | `src/content.mjs` |
| Uvjeti, privatnost, pitanja | `src/info.mjs` |

## Objava na Vercelu
1. Uvezi repozitorij.
2. Dovrši popis iz `npm run provjera`, napravi probnu narudžbu.
3. Postavi `SITE.live = true`. Do tada je cijeli web označen `noindex`.

## Sljedeći val kvartova
Upiši tekst kvarta u `Q` u `src/places.mjs` i stranica se sama pojavi. `VAL=2` gradi sve kvartove odjednom, ali oni bez vlastitog teksta dobiju tekst četvrti, što Google može ocijeniti kao kopije.

## Fotografije
Sad su na webu ilustracije izrađene AI-jem (`public/foto/studio`, skripta `scripts/studio.py`), označene uz buket i na `/fotografije`. Prave slike spremi kao `public/foto/<slug>.jpg` (omjer 4:5) i postavi `SITE.photos = true`. Gradnja odbija `live: true` dok to nije napravljeno.

## Cjenik
Gradnja radi `/cjenik.csv` i datirani CSV. Kad promijeniš cijenu, objavi do 11 h istog dana, a stari CSV iz `dist/cjenici` spremi u `public/cjenici/` na 15 dana. Sidrena cijena sada je jednaka trenutačnoj: pri prvoj promjeni cijene dodaj proizvodu staru vrijednost.
