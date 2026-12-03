# TODO

## Build dual ESM / CJS (interop Vite 8 / Rolldown)

- [ ] `npm run build` : vérifier la présence de
  - `lib/index.js` (CJS, `exports.default = BaseComponent`)
  - `lib/esm/index.js` (contient `export default class BaseComponent`)
  - `lib/esm/index.d.ts`
  - `lib/esm/package.json` (`{"type":"module"}`)
- [ ] `npm pack --dry-run` : les 5 fichiers de `files` sont listés, et seulement eux.
- [ ] Contrôle de la résolution dans Node :
  - `node --input-type=module -e "import B from '@diyfr/base-component'; console.log(typeof B)"` → `function`
  - `node -e "console.log(typeof require('@diyfr/base-component').default)"` → `function`
- [x] Version passée à `1.0.0` (paquet et `example/package.json`).
- [ ] Mettre à jour `package-lock.json` (`npm install`) pour refléter la version `1.0.0`.

## Breaking changes 1.0.0 (à reporter dans la release GitHub)

- `render()` retourne `void` (plus de `Promise`, plus de délai de 300 ms). `onInit` est appelé de façon synchrone :
  il doit être défini **avant** `render()`. `.then()` sur `render()` ne fonctionne plus ; `await render()` reste inoffensif.
- `remove()` ne prend plus de paramètre et retourne `void`. Elle appelle le nouveau crochet `onDestroy()`, puis `element.remove()` : aucune exception si l'élément est absent du DOM.
- `render(parent)` reconnaît un composant parent par sa propriété `element` (et non plus par `instanceof BaseComponent`) : fonctionne même si deux copies de la librairie sont chargées.
- Le paquet est publié en ESM et en CJS (`exports` avec conditions `import` / `require`).
- `classListUpdate(className, add?)` : nouvelle surcharge sans élément (cible `this.element`) et bascule (toggle) si `add` est omis.
- `render()` retourne `this` (chaînage : `const t = new Toast().render(el)`).
- `onInit` devient une méthode : elle peut être surchargée (`onInit() {...}`) ou affectée (`this.onInit = ...`).
- `resetTextEvent` (WIP, inutilisé) est supprimé.
- `removeChilds()` est renommé `removeChildren()` et retourne `void` (synchrone, `replaceChildren()`). Les appels `dispose()` et `disposeChilds()` sur les enfants sont abandonnés :
  ils visaient des nœuds DOM qui ne les implémentent pas.
- `waitForRendering(id, timeoutMs?)` : résout `null` après le délai, au lieu d'attendre indéfiniment.

## Formatage

- [ ] `.pretierrc.js` (faute de frappe, contenu JSON) a été renommé en `.prettierrc`. Prettier va donc enfin appliquer
  `semi: false`, `singleQuote`, `arrowParens: avoid`. Lancer `npm run format` (gros diff attendu : suppression des `;`)
  et le commiter à part. Si les `;` doivent rester, passer `"semi": true` avant.

## Exemple (Vite 8)

- [ ] Valider le correctif avant publication : remplacer temporairement la dépendance par
  `"@diyfr/base-component": "file:.."` (après `npm run build` à la racine), puis lancer `npm run dev` et `npm run build`.
- [ ] Vérifier l'absence de `Class extends value ... is not a constructor or null`, **sans** `legacy.inconsistentCjsInterop`.
- [ ] `vite-plugin-pwa` (0.16, non utilisé, incompatible avec Vite 8) a été retiré. Le réintroduire dans une version compatible avec Vite 8 si une PWA est souhaitée.
- [ ] `@diyfr/quickdom` : vérifier qu'il publie aussi un build ESM. Sinon, appliquer le même correctif à ce paquet.

## TypeScript 7

Le paquet et l'exemple déclarent `typescript ^7.0.2`. Points à vérifier au premier build :

- [ ] `rootDir` : forcé à `./src` dans `tsconfig.json`, car le défaut a changé (le dossier du tsconfig, ce qui donnerait `lib/src/index.js`). Vérifier que la sortie est bien `lib/index.js`.
- [ ] `moduleResolution` : `tsconfig.json` (`module: commonjs`) n'en définit pas. Le défaut implicite `node10` est déprécié ou supprimé.
  En cas d'erreur, ajouter `"moduleResolution": "bundler"` (ou passer à `"module": "node16"` + `"moduleResolution": "node16"`).
  `tsconfig.esm.json` définit déjà `"moduleResolution": "bundler"`.
- [ ] `types` : le défaut est devenu `[]`. Les globals Jest (`describe`, `expect`…) ne sont plus inclus automatiquement.
  Ajouter `"types": ["jest"]` dans la config utilisée par ts-jest si nécessaire.
- [ ] Options dépréciées : contrôler les avertissements et erreurs (`target: ES6` reste accepté, mais envisager `ES2020`).
- [ ] Tests : `ts-jest` 29 et `ts-node` 10 s'appuient sur l'API JS du compilateur, que TypeScript 7 (port natif) peut ne pas fournir.
  - Vérifier `npm test`.
  - En cas d'échec : garder `typescript@5.x` (ou `@typescript/typescript6`) pour Jest uniquement, ou passer à un transformeur sans compilateur TS (`@swc/jest`, `esbuild-jest`), ou migrer vers Vitest.
  - Le script `test` passe par `ts-node` pour lancer Jest. Il peut être remplacé par `jest` directement (Jest 30 lit `jest.config.ts` via ts-node ou un loader natif).
- [ ] Exemple : `tsc --noEmit` avec TypeScript 7. Vérifier que `custom.d.ts` et `vite/client` sont toujours résolus (défaut `types: []`) ;
  ajouter `"types": ["vite/client"]` si besoin.
- [ ] CI (`.github/workflows/npm-publish.yml`) : Node 20. Vérifier la compatibilité avec Vite 8, Jest 30 et TypeScript 7 (Node ≥ 20.19 / 22.12 requis par Vite 8). Envisager `node-version: 22.x`.
