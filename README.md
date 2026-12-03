# BaseComponent
La librairie `base-component` fournit une classe abstraite en TypeScript qui va vous permettre la création de composants HTML. A vous de définir la complexité de vos composants et des interactions possibles. 

Ce n'est pas un framework, il n'y a pas de dépendances (donc pas de CVE), mais cela vous laisse la possibilité de créer des applications WEB structurées et facilement maintenables, car c'est du HTML de base ! 

A vous de créer votre projet single page en vanilla-js 😊

### Installation
```bash
npm install @diyfr/base-component
```

### Utilisation
Créez une classe qui hérite de `BaseComponent` et définit la propriété `element`.

```typescript
import BaseComponent from '@diyfr/base-component';

class Clock extends BaseComponent {
  element = document.createElement('time');
  private timer?: number;

  onInit(): void {
    // Appelée par render(), l'élément est déjà dans le DOM
    this.timer = window.setInterval(() => (this.element.textContent = new Date().toLocaleTimeString()), 1000);
  }

  onDestroy(): void {
    // Appelée par remove(), avant le retrait de l'élément
    clearInterval(this.timer);
  }
}

const clock = new Clock().render(document.getElementById('app')!);
// ...
clock.remove();
```

Un exemple d'application complète est disponible [ici](./example/) (voir le composant [HorizontalTab](./example/src/components/horizontal-tab/horizontal-tab.ts) et son évènement `onChange` utilisé [ici](./example/src/features/tabs/tabs.ts#L24)).

### API
Toutes les méthodes sont synchrones, sauf `waitForRendering`.

| Membre | Description |
|---|---|
| `element: HTMLElement` | **À définir.** Élément racine du composant. |
| `render(parent?: HTMLElement \| BaseComponent): this` | Ajoute `element` au parent (`body` par défaut), puis appelle `onInit()`. Retourne le composant. |
| `onInit(): void` | Crochet appelé après l'insertion. À surcharger, ou à affecter avant `render()`. |
| `remove(): void` | Appelle `onDestroy()`, puis retire `element` du DOM. Sans effet s'il n'y est pas. |
| `onDestroy(): void` | Crochet appelé avant le retrait (libérer écouteurs, timers…). |
| `removeChildren(): void` | Vide `element`. N'appelle pas `onDestroy()` des composants enfants : appelez leur `remove()` si besoin. |
| `classListUpdate(...)` | Ajoute, retire ou bascule une classe CSS. Retourne `true` si la classe est présente après l'appel. |
| `waitForRendering(id, timeoutMs?): Promise<HTMLElement \| null>` | Attend qu'un élément ajouté par un autre code soit dans le DOM. `null` si le délai est dépassé. |

```typescript
this.classListUpdate('active', true);         // ajoute
this.classListUpdate('active', false);        // retire
this.classListUpdate('active');               // bascule
this.classListUpdate(button, 'active', true); // sur un autre élément

const el = await this.waitForRendering('myElementId', 2000); // HTMLElement | null
```

### Migration 0.x → 1.0
- `render()` et `remove()` sont synchrones et ne retournent plus de `Promise` (plus de délai de 300 ms). `render()` retourne le composant.
- `onInit` est appelé pendant `render()` : définissez-le **avant** l'appel.
- `remove()` ne prend plus de paramètre.
- `removeChilds()` devient `removeChildren()` (synchrone).
- `resetTextEvent` est supprimé.
- Le paquet est publié en ESM et CJS : `legacy.inconsistentCjsInterop` n'est plus nécessaire avec Vite 8.

### Licence
Ce projet est sous licence MIT. Consultez le fichier [LICENSE](LICENSE) pour plus d'informations.
