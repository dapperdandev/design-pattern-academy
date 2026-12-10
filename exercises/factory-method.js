/**
 * Exercise 0003 — Factory Method pattern, dungeon edition.
 *
 * Content only: prose, expectations, checks, quiz. The extension supplies the
 * lesson panel and the gating; VS Code supplies the editor and type-checking.
 *
 * The factory method is literally named `factoryMethod()` so the role is never in
 * doubt; the finale has the learner rename it to what real code would call it. The
 * creator's own logic (spawning a wave) is the smallest thing that still justifies
 * the role: if the creator did nothing but `new`, a plain function would be the
 * better answer and the exercise would be teaching ceremony.
 */
'use strict';

var MONSTER_FIELDS = ['health', 'damage'];

/**
 * `name` is a display string, so it is compared loosely — case and spacing are the
 * learner's business, and failing someone for 'Goblin' would be grading typography
 * rather than the pattern. The numbers are compared exactly.
 */
function looseName(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Compare a monster against an expected field set. Returns a message, or null when it matches. */
function monsterWrong(got, want, what) {
  if (!got || typeof got !== 'object') {
    return what + ' should return a monster object, but returned ' + JSON.stringify(got) + '.';
  }
  if (typeof got.name !== 'string' || !got.name) {
    return what + ': name should be a non-empty string but was ' + JSON.stringify(got.name) + '.';
  }
  if (looseName(got.name) !== looseName(want.name)) {
    return what + ': name should be ' + JSON.stringify(want.name) + ' (any capitalisation) but was ' +
      JSON.stringify(got.name) + '.';
  }
  for (var i = 0; i < MONSTER_FIELDS.length; i++) {
    var k = MONSTER_FIELDS[i];
    if (got[k] !== want[k]) {
      return what + ': ' + k + ' should be ' + JSON.stringify(want[k]) +
        ' but was ' + JSON.stringify(got[k]) + '.';
    }
  }
  return null;
}

/**
 * A throwaway subclass of the learner's creator, built here in the check rather
 * than in the exercise file. It is what lets step 3 prove that spawnWave() calls
 * this.factoryMethod() before the learner has written a single concrete creator.
 */
function probeDungeon(c) {
  var made = [];
  var Probe = class extends c.g.Dungeon {
    factoryMethod() {
      var monster = { name: 'probe-' + made.length, health: 1, damage: 1 };
      made.push(monster);
      return monster;
    }
  };
  return { dungeon: new Probe(), made: made };
}

module.exports = {
    meta: {
      id: 'factory-method',
      number: '0003',
      title: 'The Factory Method Pattern',
      heading: 'Let the subclass decide what to make',
      emoji: '🐉',
      domain: 'Dungeon monsters',
      category: 'Creational',
      blurb: 'One spawn loop, two dungeons, and a factory method each dungeon fills in. Product, ' +
             'Concrete Product, Creator, Concrete Creator.',
      intro:
        '<p class="lede">A <b>factory method</b> is a method whose only job is to create and return ' +
        'an object. In the <b>Factory Method</b> pattern, a base class declares one without ' +
        'implementing it, calls it from its own logic, and lets each subclass decide which class ' +
        'it returns.</p>' +
        '<h3>The problem it solves</h3>' +
        '<p>A dungeon spawns a wave of monsters. Written directly, the spawning code has to name ' +
        'every monster there is:</p>' +
        '<pre class="snippet">spawnWave(size: number): Monster[] {\n' +
        '  const wave: Monster[] = [];\n' +
        '  for (let i = 0; i &lt; size; i++) {\n' +
        '    wave.push(this.kind === \'cave\' ? new Goblin() : new Dragon());\n' +
        '  }\n' +
        '  return wave;\n' +
        '}</pre>' +
        '<p>Every new monster means editing this loop. Factory Method moves the <code>new</code> ' +
        'into a method of its own, and lets each kind of dungeon override it:</p>' +
        '<pre class="snippet">abstract class Dungeon {\n' +
        '  abstract factoryMethod(): Monster;   // each subclass fills this in\n\n' +
        '  spawnWave(size: number): Monster[] {\n' +
        '    // the same loop, calling this.factoryMethod()\n' +
        '  }\n' +
        '}\n\n' +
        'class GoblinCave extends Dungeon {\n' +
        '  factoryMethod(): Monster { return new Goblin(); }\n' +
        '}</pre>' +
        '<p>The loop is written once and never names a monster. A new monster is a new subclass, ' +
        'not an edit.</p>' +
        '<h3>The cast</h3>' +
        '<table>' +
        '<tr><th>Product</th><td>The type the factory method returns. — <code>Monster</code></td></tr>' +
        '<tr><th>Concrete Product</th><td>One real implementation. — <code>Goblin</code>, ' +
          '<code>Dragon</code></td></tr>' +
        '<tr><th>Creator</th><td>Declares the factory method without implementing it, and uses it ' +
          'in logic of its own. — <code>Dungeon</code></td></tr>' +
        '<tr><th>Concrete Creator</th><td>Overrides the factory method to return one concrete ' +
          'product, and does nothing else. — <code>GoblinCave</code>, <code>DragonLair</code></td></tr>' +
        '<tr><th>Client</th><td>Holds a creator, calls its methods, never sees a concrete ' +
          'product. — your code at the bottom of the file</td></tr>' +
        '</table>' +
        '<h3>Reach for it when…</h3>' +
        '<ul><li>a class does useful work around creating something, but shouldn\'t know ' +
          '<i>which</i> something</li>' +
        '<li>you want a new variant to be a new subclass rather than an edit to an ' +
          '<code>if</code> or <code>switch</code></li></ul>' +
        '<h3>…and skip it when</h3>' +
        '<p>nothing surrounds the creation. A plain <code>makeMonster(kind)</code> function with a ' +
        '<code>switch</code> — a <i>simple factory</i> — is then simpler. It is what people often ' +
        'mean by "a factory", but it is <b>not</b> this pattern: here a <b>subclass</b> makes the ' +
        'choice, and the base class has work of its own around it.</p>' +
        '<p>You will build the four roles in the order above — each step explains one, then ' +
        'checks it.</p>',
      howto: 'Write your code in <code>factory-method.ts</code> beside this panel. Every save ' +
        're-runs the checks, or press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Enter</kbd>. Type errors ' +
        'come from VS Code itself — if it\'s underlined in the editor, fix that first. You can also ' +
        'run the file directly: <code>node factory-method/factory-method.ts</code>.',
      primarySource: {
        url: 'https://refactoring.guru/design-patterns/factory-method',
        label: 'Factory Method — Refactoring.Guru',
        note: '(roles, and how it differs from a "simple factory"). Canonical reference: ' +
              '<i>Design Patterns</i>, Gamma, Helm, Johnson &amp; Vlissides (1994).'
      },
      references: [
        { name: 'factory-method-pattern.md', label: 'Factory Method cheat sheet' },
        { name: 'design-patterns-glossary.md', label: 'Design-patterns glossary' }
      ],
      finale: '🎉 <b>All four roles built.</b>' +
        '<p><b>Try it out.</b> <code>enter()</code> never names a monster, and never asks which ' +
        'dungeon it was handed:</p>' +
        '<pre class="snippet">function enter(dungeon: Dungeon): void {\n' +
        '  const wave = dungeon.spawnWave(3);\n' +
        '  const damage = wave.reduce((total, monster) =&gt; total + monster.damage, 0);\n' +
        '  console.log(`${wave[0].name} wave: ${damage} damage per turn`);\n' +
        '}\n\n' +
        'enter(new GoblinCave());\n' +
        'enter(new DragonLair());</pre>' +
        '<p>Run it: <code>node factory-method/factory-method.ts</code>.</p>' +
        '<p><b>To make it stick:</b></p>' +
        '<ul style="margin:8px 0 0; padding-left:18px;">' +
        '<li><b>Now:</b> add a <code>Spider</code> and a <code>SpiderNest</code>, and pass it to ' +
          '<code>enter()</code>. Nothing above the new classes should need a line changed.</li>' +
        '<li><b>Next:</b> rename <code>factoryMethod()</code> to <code>createMonster()</code> — what ' +
          'real code would call it. Still the pattern: the role makes it a factory method, not the ' +
          'name.</li>' +
        '<li><b>Then:</b> answer in your own words: what does <code>Dungeon</code> give you that a ' +
          '<code>makeMonster(kind)</code> function does not? Point at <code>spawnWave()</code>.</li>' +
        '<li><b>In ~2 days:</b> rebuild the file cold. Spaced retrieval beats rereading.</li></ul>'
    },

    // The Monster interface is erased at runtime, so step 1 is checked against
    // the source; everything below is a class and can be exercised directly.
    captures: ['Goblin', 'Dragon', 'Dungeon', 'GoblinCave', 'DragonLair'],

    // What each concrete product should contain. Fields, not formatted text.
    expected: {
      goblin: { name: 'goblin', health: 30,  damage: 5 },
      dragon: { name: 'dragon', health: 300, damage: 50 }
    },

    scaffold: [
      '/**',
      ' * THE FACTORY METHOD PATTERN - dungeon edition',
      ' * Follow the steps in the left panel. Run checks: Ctrl+Alt+Enter.',
      ' */',
      '',
      '// -- STEP 1 - PRODUCT ------------------------------------------',
      '',
      '',
      '// -- STEP 2 - CONCRETE PRODUCTS --------------------------------',
      '',
      '',
      '// -- STEP 3 - CREATOR ------------------------------------------',
      '',
      '',
      '// -- STEP 4 - CONCRETE CREATORS --------------------------------',
      '',
      ''
    ].join('\n'),

    steps: [
      {
        title: 'The Product interface',
        chip: 'role: Product',
        body:
          '<p>The <b>Product</b> is the type the factory method returns. It is an ' +
          '<i>interface</i>, so the rest of the code can say "a monster" without naming which ' +
          'one.</p>' +
          '<p><b>Write</b> <code>interface Monster</code> with three members:</p><ul>' +
          '<li><code>name: string</code></li>' +
          '<li><code>health: number</code></li>' +
          '<li><code>damage: number</code></li></ul>' +
          '<p><b>Checkpoint:</b> run checks. Nothing to log yet — an interface is erased at compile ' +
          'time, so this step is verified by reading your <i>source text</i>.</p>',
        checks: [
          {
            name: 'interface Monster declared, with all three members',
            run: function (c) {
              if (!/interface\s+Monster\b/.test(c.clean)) {
                return 'Declare `interface Monster { name: string; health: number; damage: number; }`. ' +
                  '(Interfaces are erased at compile time, so this check reads your source text — ' +
                  'there is nothing left of one at runtime!)';
              }
              var m = c.clean.match(/interface\s+Monster\s*\{([\s\S]*?)\}/);
              if (!m) return 'Could not read the interface body.';
              var missing = ['name', 'health', 'damage'].filter(function (f) {
                return !(new RegExp('\\b' + f + '\\s*:')).test(m[1]);
              });
              if (missing.length) return 'Monster is missing: ' + missing.join(', ');
            }
          }
        ]
      },

      {
        title: 'Concrete Products',
        chip: 'role: Concrete Product',
        body:
          '<p>Two monsters, each a class that <code>implements Monster</code> with its values ' +
          'baked in. <b>Write both:</b></p><ul>' +
          '<li><code>Goblin</code> — <code>\'goblin\'</code>, 30 health, 5 damage</li>' +
          '<li><code>Dragon</code> — <code>\'dragon\'</code>, 300 health, 50 damage</li></ul>' +
          '<details class="hint"><summary>Hint — the shape of one</summary>' +
          '<pre class="snippet">class Goblin implements Monster {\n' +
          '  name = \'goblin\';\n' +
          '  health = 30;\n' +
          '  damage = 5;\n' +
          '}</pre></details>' +
          '<p class="why"><code>name</code> is compared loosely — <code>\'Goblin\'</code> passes ' +
          'too. The numbers are compared exactly.</p>' +
          '<p><b>Checkpoint:</b></p>' +
          '<pre class="snippet">console.log(new Goblin());\n' +
          'console.log(new Dragon());</pre>' +
          '<div class="expected">Goblin { name: \'goblin\', health: 30, damage: 5 }\n' +
          'Dragon { name: \'dragon\', health: 300, damage: 50 }</div>',
        checks: [
          {
            name: 'both monsters implement Monster',
            run: function (c) {
              var names = ['Goblin', 'Dragon'];
              for (var i = 0; i < names.length; i++) {
                var n = names[i];
                var declared = new RegExp('class\\s+' + n + '\\s+implements\\s+Monster\\b').test(c.clean);
                if (!declared || typeof c.g[n] !== 'function') {
                  return 'Declare `class ' + n + ' implements Monster`.';
                }
              }
            }
          },
          {
            name: 'each monster carries its own values',
            run: function (c) {
              return monsterWrong(new c.g.Goblin(), c.expect.goblin, 'new Goblin()') ||
                monsterWrong(new c.g.Dragon(), c.expect.dragon, 'new Dragon()');
            }
          }
        ]
      },

      {
        title: 'The Creator and its factory method',
        chip: 'role: Creator',
        body:
          '<p>The <b>Creator</b> is a base class with real work to do — here, spawning a wave of ' +
          'monsters. It needs a new monster for every slot in the wave but doesn\'t know which kind, ' +
          'so it declares a <b>factory method</b> and leaves the body to its subclasses.</p>' +
          '<p><b>Write</b> <code>abstract class Dungeon</code> with:</p><ul>' +
          '<li><code>abstract factoryMethod(): Monster;</code> — the factory method. No body: a ' +
            'dungeon doesn\'t know what lives in it.</li>' +
          '<li><code>spawnWave(size: number): Monster[]</code> — calls ' +
            '<code>this.factoryMethod()</code> <code>size</code> times and returns the monsters in ' +
            'an array.</li></ul>' +
          '<details class="hint"><summary>Hint — spawnWave()</summary>' +
          '<pre class="snippet">spawnWave(size: number): Monster[] {\n' +
          '  const wave: Monster[] = [];\n' +
          '  for (let i = 0; i &lt; size; i++) {\n' +
          '    wave.push(this.factoryMethod());\n' +
          '  }\n' +
          '  return wave;\n' +
          '}</pre></details>' +
          '<p class="why">The name <code>factoryMethod()</code> spells out the role so you can\'t ' +
          'miss it. Real code names it for what it makes — <code>createMonster()</code> — and the ' +
          'pattern is the same.</p>' +
          '<p class="why">⚠ <code>abstract</code> only exists for the type-checker. Node erases it, ' +
          'so <code>new Dungeon()</code> would still <i>run</i> — which is why the checks wait for ' +
          'an editor with no red squiggles.</p>' +
          '<p><b>Checkpoint:</b> run checks. Nothing to create yet — an abstract class needs a ' +
          'subclass, which is step 4. The checker makes a throwaway one to test your ' +
          '<code>spawnWave()</code>.</p>',
        checks: [
          {
            name: 'abstract class Dungeon declares an abstract factoryMethod()',
            run: function (c) {
              if (!/abstract\s+class\s+Dungeon\b/.test(c.clean)) {
                return 'Declare `abstract class Dungeon`.';
              }
              if (!/abstract\s+factoryMethod\s*\(\s*\)\s*:\s*Monster\b/.test(c.clean)) {
                return 'Declare the factory method with no body: `abstract factoryMethod(): Monster;`';
              }
              if (typeof c.g.Dungeon !== 'function') return 'No Dungeon class found yet.';
            }
          },
          {
            name: 'spawnWave() calls this.factoryMethod() once per monster',
            run: function (c) {
              var p = probeDungeon(c);
              if (typeof p.dungeon.spawnWave !== 'function') return 'No spawnWave() method on Dungeon yet.';
              var wave = p.dungeon.spawnWave(3);
              if (!Array.isArray(wave)) {
                return 'spawnWave(3) should return an array of monsters, but returned ' +
                  JSON.stringify(wave) + '.';
              }
              if (p.made.length === 0) {
                return 'spawnWave(3) never called this.factoryMethod(). The dungeon must not create a ' +
                  'monster itself — that choice belongs to the subclass.';
              }
              if (p.made.length !== 3) {
                return 'spawnWave(3) should call this.factoryMethod() 3 times — once per monster — ' +
                  'but called it ' + p.made.length + ' time' + (p.made.length === 1 ? '' : 's') + '.';
              }
              if (wave.length !== 3 || wave.some(function (m, i) { return m !== p.made[i]; })) {
                return 'spawnWave(3) should return the 3 monsters this.factoryMethod() made.';
              }
            }
          }
        ]
      },

      {
        title: 'Concrete Creators',
        chip: 'role: Concrete Creator',
        body:
          '<p>Each <b>Concrete Creator</b> extends <code>Dungeon</code> and overrides ' +
          '<code>factoryMethod()</code> to return one kind of monster. That is <i>all</i> it does — ' +
          '<code>spawnWave()</code> is inherited. <b>Write both:</b></p><ul>' +
          '<li><code>class GoblinCave extends Dungeon</code> — <code>factoryMethod()</code> returns ' +
            '<code>new Goblin()</code></li>' +
          '<li><code>class DragonLair extends Dungeon</code> — <code>factoryMethod()</code> returns ' +
            '<code>new Dragon()</code></li></ul>' +
          '<p class="why">Keep the return type <code>Monster</code>, not <code>Goblin</code>: ' +
          'callers were promised a monster and shouldn\'t start depending on which one. And return a ' +
          '<b>new</b> monster on every call — a wave that reuses one goblin <i>is</i> one goblin: hit ' +
          'it and the whole wave loses health.</p>' +
          '<p><b>Checkpoint:</b></p>' +
          '<pre class="snippet">const goblins = new GoblinCave().spawnWave(2);\n' +
          'goblins[0].health -= 10;   // hit the first goblin\n\n' +
          'console.log(goblins[0].health, goblins[1].health);\n' +
          'console.log(new DragonLair().spawnWave(1));</pre>' +
          '<div class="expected">20 30\n' +
          '[ Dragon { name: \'dragon\', health: 300, damage: 50 } ]</div>' +
          '<p class="why">Only the goblin you hit lost health — two monsters, not one.</p>',
        checks: [
          {
            name: 'both dungeons extend Dungeon',
            run: function (c) {
              var names = ['GoblinCave', 'DragonLair'];
              for (var i = 0; i < names.length; i++) {
                var n = names[i];
                if (typeof c.g[n] !== 'function') return 'No ' + n + ' class found yet.';
                if (!new RegExp('class\\s+' + n + '\\s+extends\\s+Dungeon\\b').test(c.clean)) {
                  return 'Declare `class ' + n + ' extends Dungeon`.';
                }
                if (!(new c.g[n]() instanceof c.g.Dungeon)) {
                  return n + ' should be a Dungeon — extend it rather than re-implementing it.';
                }
              }
            }
          },
          {
            name: 'factoryMethod() still promises a Monster',
            run: function (c) {
              var m = c.clean.match(/factoryMethod\s*\(\s*\)\s*:\s*(Goblin|Dragon)\b/);
              if (m) {
                return 'One factoryMethod() is annotated `: ' + m[1] + '`. Keep the promise as ' +
                  '`factoryMethod(): Monster` — narrowing it lets callers start depending on the ' +
                  'concrete monster, which is the coupling the pattern exists to remove.';
              }
            }
          },
          {
            name: 'each factoryMethod() returns its own monster',
            run: function (c) {
              var pairs = [['GoblinCave', 'Goblin', c.expect.goblin], ['DragonLair', 'Dragon', c.expect.dragon]];
              for (var i = 0; i < pairs.length; i++) {
                var made = new c.g[pairs[i][0]]().factoryMethod();
                var msg = monsterWrong(made, pairs[i][2], pairs[i][0] + '.factoryMethod()');
                if (msg) return msg;
                if (!(made instanceof c.g[pairs[i][1]])) {
                  return pairs[i][0] + '.factoryMethod() should return `new ' + pairs[i][1] + '()`.';
                }
              }
            }
          },
          {
            name: 'spawnWave() gets a separate monster for every slot',
            run: function (c) {
              var pairs = [['GoblinCave', c.expect.goblin], ['DragonLair', c.expect.dragon]];
              for (var i = 0; i < pairs.length; i++) {
                var what = 'new ' + pairs[i][0] + '().spawnWave(2)';
                var wave = new c.g[pairs[i][0]]().spawnWave(2);
                if (!Array.isArray(wave) || wave.length !== 2) {
                  return what + ' should return 2 monsters, but returned ' + JSON.stringify(wave) + '.';
                }
                var msg = monsterWrong(wave[0], pairs[i][1], what + '[0]');
                if (msg) return msg;
                if (wave[0] === wave[1]) {
                  return what + ' returned the same object twice — hit one and both lose health. ' +
                    'factoryMethod() must create a new monster on every call.';
                }
              }
            }
          }
        ]
      }
    ],

    quiz: [
      {
        q: 'The factory method itself is declared…',
        options: ['in the creator, unimplemented', 'in the product, as a field',
                  'in the client, as a helper', 'in a module, as a function'],
        answer: 0,
        explain: 'The creator declares it and calls it; subclasses decide what it returns. A ' +
          'standalone helper function is a "simple factory", not this pattern.'
      },
      {
        q: 'To add spiders, living in a spider nest, you…',
        options: ['add two classes, edit nothing', 'add a case to spawnWave()',
                  'add a field to Monster', 'add a method to Dungeon'],
        answer: 0,
        explain: 'A <code>Spider</code>, and a <code>SpiderNest</code> whose ' +
          '<code>factoryMethod()</code> returns one. <code>Monster</code>, <code>Dungeon</code> and ' +
          '<code>spawnWave()</code> stay untouched — that is what the pattern buys.'
      },
      {
        q: 'Abstract Factory differs from Factory Method by creating…',
        options: ['a family of related products', 'exactly one shared instance',
                  'one product, via subclasses', 'products assembled in steps'],
        answer: 0,
        explain: 'Abstract Factory is one object with several creation methods that must agree ' +
          '(a matching chair <i>and</i> table). Option 2 is Singleton, option 4 is Builder, and ' +
          'option 3 is Factory Method itself.'
      }
    ]
};
