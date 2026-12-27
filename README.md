# Személyi edző portfólió – Szilasi Boldizsár

Bemutató weboldal egy személyi edző számára. Saját fejlesztés (ORSBUILDS), tiszta HTML/CSS/JavaScript, keretrendszer és build lépés nélkül.

## Mappaszerkezet

```
personaltrainer_project/
├── index.html        – az oldal tartalma és szerkezete
├── css/
│   └── style.css     – stílusok
├── js/
│   └── script.js     – interakciók
└── assets/
    └── images/       – saját képek helye
```

## Helyi futtatás

Nyisd meg az `index.html`-t böngészőben, vagy indíts egy egyszerű szervert:

```bash
npx serve .
```

## Telepítés

Statikus oldal, közvetlenül telepíthető Vercelre (build parancs nem kell).

## Kapcsolati űrlap (e-mail küldés)

Az űrlap a `api/contact.js` Vercel-függvénynek küld, ami a [Resend](https://resend.com) szolgáltatással továbbítja az üzenetet e-mailben.
Beállítás a Vercelen (Project → Settings → Environment Variables):

| Változó | Példa |
| --- | --- |
| `RESEND_API_KEY` | a Resend API-kulcs (titkos) |
| `CONTACT_TO_EMAIL` | az edző e-mail-címe, ide érkeznek az üzenetek |
| `CONTACT_FROM_EMAIL` | `Szilasi Boldizsár weboldal <urlap@orsdigital.hu>` |

Amíg ezek nincsenek beállítva, az űrlap a látogató levelezőprogramját nyitja meg (tartalék megoldás).
