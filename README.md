# Services UI

A UI component library for use with Thunderbird Services

Note this is heavily work-in-progress.

## Usage

Install the library:

```bash
npm i @thunderbirdops/services-ui
```

Include the stylesheet into your top-level component:

```ts
import '@thunderbirdops/services-ui/style.css';
```

Now you can use UI components by importing them in your components:

```ts
import { PrimaryButton } from '@thunderbirdops/services-ui';
```

Services UI reads the page's `<html lang>` when it loads and uses the browser
language if the page has no valid language tag. Built-in strings without a
translation fall back to English.

## Library Development

We have the following structure for Vue components:

1. `src/foundation/`: Foundational items (typography, icons, spacing, etc.)
2. `src/components/`: Design system components (buttons, badges, etc.)
3. `src/patterns/`: Custom usage or bundling of two or more design system components (copy button, standard footer, etc.)

### Storybook

You can access storybook by running:

```bash
pnpm run storybook
```

### Building

You can build the library by running:

```bash
pnpm run build
```

### Translations

The npm and Storybook workflows bundle German, French, Italian, and Japanese from
the `main` branch of [thundermail-l10n](https://github.com/thunderbird/thundermail-l10n).
The workflow log and job summary record the exact catalog commit used for each build.

#### Test translations in Storybook

Run these commands from the Services UI checkout. Skip the clone step if you
already have a `thundermail-l10n` checkout and pass its path to `l10n:prepare`.

```bash
pnpm install
git clone https://github.com/thunderbird/thundermail-l10n.git ../thundermail-l10n
pnpm run l10n:prepare ../thundermail-l10n
pnpm run storybook
```

To test a translation branch, check it out in `thundermail-l10n` before running
`l10n:prepare`. After editing a catalog there, rerun `l10n:prepare` and reload Storybook.
The same staging step also supplies translations to `pnpm run build`.

In Storybook, open **Components → SwitchToggle → Legend**.
[Open the local story](http://localhost:6006/?path=/story/components-switchtoggle--legend)

In the browser console, set the locale and reload the page.

```js
localStorage.setItem('locale', 'fr');
location.reload();
```

The French legend should read **Désactivé** and **Activé**. Repeat with `de`,
`it`, `ja`, or `en` to check the other languages.

To return to the browser's default language, clear the override and reload.

```js
localStorage.removeItem('locale');
location.reload();
```

A locale without a staged catalog falls back to English. To remove the staged
catalogs entirely, delete `src/locales/generated.json` and restart Storybook
if it is running.

### Testing

You can run the vue.js components tests by running:

```bash
pnpm install
pnpm run test:components
```

The first run of `test:components` or `test:unit` fetches `thundermail-l10n` into
`.cache/thundermail-l10n`. Later runs use that checkout offline.
Run `git -C .cache/thundermail-l10n pull --ff-only` to refresh it. To test a
different checkout, set `SERVICES_UI_L10N_PATH` to its path before running the tests.

Accessibility tests run against Storybook stories in a real browser via Playwright. The first time you run them, install the Playwright browser binaries:

```bash
pnpm run test:a11y:setup
```

Then run the tests:

```bash
pnpm run test:a11y
```

### Publishing a new version

Once a release is deemed either a major update, minor update or patch update go ahead and update the version in package.json. Don't forget to run `pnpm install` to update the package version number in the lockfile too.

Once that's done commit it with the version number (i.e. if the new version is 0.6.1, commit just package.json and pnpm-lock.yaml with the message "0.6.1".)

After that create a tag for that commit as v$versionNumber (i.e. v0.6.1 from our previous example.) and draft and publish a new release based off that tag. The npm automation should kick in, and it should publish that new version soon.

## Exporting as Web Components

Using Vite, you can create Web Components (also known as "Custom Elements") from Vue components.

Running `pnpm run build:ce` ("ce" for "Custom Elements") produces two files that can be included in a static website:

* `dist/boltweb.iife.js`
* `dist/boltweb.css`

Example usage:

```html
<bolt-primary-button outline href="{{ url('roadmaps.desktop') }}">
  Visit Desktop Roadmap
</bolt-primary-button>
```

### Specifying which components to export

In `/src/index.ce.ts`, there are 4 steps for specifying the Vue components that will be exported as Web Components:

1. Import the components.
2. Call `defineCustomElement`.
3. Register a tag name.
4. Add the converted element to the `export` object.

For reference, here's the code that performs those steps for `PrimaryButton`:

```ts
// Import the Components to convert.
import { PrimaryButton } from './main';

// Convert each to a Web Component.
const BoltPrimaryButton = defineCustomElement(PrimaryButton);

// Register globally.
customElements.define('bolt-primary-button', BoltPrimaryButton);

// Provide components for use.
export { BoltPrimaryButton };
```

### Displaying the text content of a Web Component

When you use one of the Web Components in your markup, you will likely want to specify the text content:

```html
<bolt-primary-button outline href="{{ url('roadmaps.desktop') }}">
  Visit Desktop Roadmap
</bolt-primary-button>
```

In this example, "Visit Desktop Roadmap" is rendered via the default `slot` of the Vue component.

If the component you want to use does not have a default slot, add it:

```diff
 <template>
   <base-button variant="primary">
     <template v-for="(_, name) in $slots" v-slot:[name]="slotData">
       <slot :name="name" v-bind="slotData" />
     </template>
+    <slot />
   </base-button>
 </template>
```

If you do not want to modify the component, you can also use named slots (which requires wrapping your text in an additional HTML element). See [https://vuejs.org/guide/extras/web-components.html#slots](the Vue docs) for more information.
