/**
 * Exercise 0003 — Factory Method pattern, monster-factory edition.
 *
 * Content only: prose, expectations, checks, quiz. The extension supplies the
 * lesson panel and the gating; VS Code supplies the editor and type-checking.
 *
 * The creator is a class literally called MonsterFactory, and the intro starts from
 * the plain switch-based factory most learners already know, then defers its creating
 * method to subclasses. The creator's own logic (spawning a wave) is the smallest
 * thing that still justifies the role: a factory that did nothing but `new` is the
 * switch version, and the exercise would be teaching ceremony.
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
 * A throwaway subclass of the learner's factory, built here in the check rather
 * than in the exercise file. It is what lets step 3 prove that spawnWave() calls
 * this.createMonster() before the learner has written a single concrete factory.
 */
function probeFactory(c) {
  var made = [];
  var Probe = class extends c.g.MonsterFactory {
    createMonster() {
      var monster = { name: 'probe-' + made.length, health: 1, damage: 1 };
      made.push(monster);
      return monster;
    }
  };
  return { factory: new Probe(), made: made };
}

module.exports = {
    meta: {
      id: 'factory-method',
      number: '0003',
      title: 'The Factory Method Pattern',
      heading: 'Let the subclass decide what to make',
      emoji: '🐉',
      domain: 'Monster factories',
      category: 'Creational',
      blurb: 'A MonsterFactory that leaves createMonster() to its subclasses — one factory per ' +
             'monster. Product, Concrete Product, Creator, Concrete Creator.',
      intro:
        '<p class="lede">A <b>factory</b> is an object whose job is to create other objects, so the ' +
        'code that needs one never calls <code>new</code> itself. In the <b>Factory Method</b> ' +
        'pattern, the factory\'s creating method — the <i>factory method</i> — is left for ' +
        'subclasses to fill in: each subclass decides which class gets made.</p>' +
        '<h3>Start with a plain factory</h3>' +
        '<p>One class that makes every kind of monster:</p>' +
        '<pre class="snippet">class MonsterFactory {\n' +
        '  createMonster(kind: string): Monster {\n' +
        '    switch (kind) {\n' +
        '      case \'goblin\': return new Goblin();\n' +
        '      case \'dragon\': return new Dragon();\n' +
        '      default: throw new Error(\'Unknown monster: \' + kind);\n' +
        '    }\n' +
        '  }\n' +
        '}\n\n' +
        'const monster = new MonsterFactory().createMonster(\'goblin\');</pre>' +
        '<p>Callers no longer write <code>new Goblin()</code> — the factory does. That is already ' +
        'useful, and it is what most people mean by "a factory". The problem: every new monster ' +
        'still means editing this <code>switch</code>.</p>' +
        '<h3>Then let subclasses decide</h3>' +
        '<p>Factory Method removes the <code>switch</code>. The base factory leaves ' +
        '<code>createMonster()</code> without a body, and one subclass per monster fills it in:</p>' +
        '<pre class="snippet">abstract class MonsterFactory {\n' +
        '  abstract createMonster(): Monster;   // the factory method\n\n' +
        '  spawnWave(size: number): Monster[] {\n' +
        '    // calls this.createMonster() size times\n' +
        '  }\n' +
        '}\n\n' +
        'class GoblinFactory extends MonsterFactory {\n' +
        '  createMonster(): Monster { return new Goblin(); }\n' +
        '}\n\n' +
        'const monster = new GoblinFactory().createMonster();</pre>' +
        '<p>A new monster is now a new factory subclass, not an edit. And <code>spawnWave()</code> ' +
        'is written once, works with every factory, and never names a monster.</p>' +
        '<h3>The cast</h3>' +
        '<table>' +
        '<tr><th>Product</th><td>The type the factory method returns. — <code>Monster</code></td></tr>' +
        '<tr><th>Concrete Product</th><td>One real implementation. — <code>Goblin</code>, ' +
          '<code>Dragon</code></td></tr>' +
        '<tr><th>Creator</th><td>The base factory. Declares the factory method without ' +
          'implementing it, and uses it in logic of its own. — <code>MonsterFactory</code></td></tr>' +
        '<tr><th>Concrete Creator</th><td>A subclass that overrides the factory method to return ' +
          'one concrete product. — <code>GoblinFactory</code>, <code>DragonFactory</code></td></tr>' +
        '<tr><th>Client</th><td>Holds a factory, calls its methods, never sees a concrete ' +
          'product. — your code at the bottom of the file</td></tr>' +
        '</table>' +
        '<h3>Reach for it when…</h3>' +
        '<ul><li>new kinds keep arriving, and you want each to be a new class rather than an edit ' +
          'to a <code>switch</code></li>' +
        '<li>the factory does useful work around creating something — like ' +
          '<code>spawnWave()</code> — that every kind should share</li></ul>' +
        '<h3>…and skip it when</h3>' +
        '<p>the kinds are few and settled, and nothing surrounds the creation. The plain ' +
        '<code>switch</code> factory above — a <i>simple factory</i> — is then simpler. It is a fine ' +
        'design; it just isn\'t this pattern.</p>' +
        '<p>You will build the four roles in the order of the table — each step explains one, then ' +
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
        'factory it was handed:</p>' +
        '<pre class="snippet">function enter(factory: MonsterFactory): void {\n' +
        '  const wave = factory.spawnWave(3);\n' +
        '  const damage = wave.reduce((total, monster) =&gt; total + monster.damage, 0);\n' +
        '  console.log(`${wave[0].name} wave: ${damage} damage per turn`);\n' +
        '}\n\n' +
        'enter(new GoblinFactory());\n' +
        'enter(new DragonFactory());</pre>' +
        '<p>Run it: <code>node factory-method/factory-method.ts</code>.</p>' +
        '<p><b>To make it stick:</b></p>' +
        '<ul style="margin:8px 0 0; padding-left:18px;">' +
        '<li><b>Now:</b> add a <code>Spider</code> and a <code>SpiderFactory</code>, and pass it to ' +
          '<code>enter()</code>. Nothing above the new classes should need a line changed.</li>' +
        '<li><b>Next:</b> compare with the <code>switch</code> factory in the intro. What did you ' +
          'trade for never editing that <code>switch</code> again?</li>' +
        '<li><b>Then:</b> Abstract Factory\'s classes are called factories too. Say from memory ' +
          'how it differs: one product, chosen by subclass — or a family of products that must ' +
          'match?</li>' +
        '<li><b>In ~2 days:</b> rebuild the file cold. Spaced retrieval beats rereading.</li></ul>'
    },

    // The Monster interface is erased at runtime, so step 1 is checked against
    // the source; everything below is a class and can be exercised directly.
    captures: ['Goblin', 'Dragon', 'MonsterFactory', 'GoblinFactory', 'DragonFactory'],

    // What each concrete product should contain. Fields, not formatted text.
    expected: {
      goblin: { name: 'goblin', health: 30,  damage: 5 },
      dragon: { name: 'dragon', health: 300, damage: 50 }
    },

    scaffold: [
      '/**',
      ' * THE FACTORY METHOD PATTERN - monster-factory edition',
      ' * Follow the steps in the left panel. Run checks: Ctrl+Alt+Enter.',
      ' */',
      '',
      '// -- STEP 1 - PRODUCT ------------------------------------------',
      '',
      '',
      '// -- STEP 2 - CONCRETE PRODUCTS --------------------------------',
      '',
      '',
      '// -- STEP 3 - CREATOR (the base factory) -----------------------',
      '',
      '',
      '// -- STEP 4 - CONCRETE CREATORS (one factory per monster) ------',
      '',
      ''
    ].join('\n'),

    steps: [
      {
        title: 'The Product interface',
        chip: 'role: Product',
        body:
          '<p>The <b>Product</b> is what the factory makes. It is an <i>interface</i>, so the rest ' +
          'of the code can say "a monster" without naming which one.</p>' +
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
        title: 'The Creator: the base factory',
        chip: 'role: Creator',
        body:
          '<p>The <b>Creator</b> is the factory itself. <code>MonsterFactory</code> declares the ' +
          '<b>factory method</b>, <code>createMonster()</code>, but gives it no body — the base ' +
          'factory doesn\'t know which monster to make. It still has work of its own that ' +
          '<i>uses</i> the factory method.</p>' +
          '<p><b>Write</b> <code>abstract class MonsterFactory</code> with:</p><ul>' +
          '<li><code>abstract createMonster(): Monster;</code> — the factory method. Subclasses ' +
            'fill it in.</li>' +
          '<li><code>spawnWave(size: number): Monster[]</code> — calls ' +
            '<code>this.createMonster()</code> <code>size</code> times and returns the monsters in ' +
            'an array.</li></ul>' +
          '<details class="hint"><summary>Hint — spawnWave()</summary>' +
          '<pre class="snippet">spawnWave(size: number): Monster[] {\n' +
          '  const wave: Monster[] = [];\n' +
          '  for (let i = 0; i &lt; size; i++) {\n' +
          '    wave.push(this.createMonster());\n' +
          '  }\n' +
          '  return wave;\n' +
          '}</pre></details>' +
          '<p class="why">⚠ <code>abstract</code> only exists for the type-checker. Node erases it, ' +
          'so <code>new MonsterFactory()</code> would still <i>run</i> — which is why the checks ' +
          'wait for an editor with no red squiggles.</p>' +
          '<p><b>Checkpoint:</b> run checks. Nothing to create yet — an abstract class needs a ' +
          'subclass, which is step 4. The checker makes a throwaway one to test your ' +
          '<code>spawnWave()</code>.</p>',
        checks: [
          {
            name: 'abstract class MonsterFactory declares an abstract createMonster()',
            run: function (c) {
              if (!/abstract\s+class\s+MonsterFactory\b/.test(c.clean)) {
                return 'Declare `abstract class MonsterFactory`.';
              }
              if (!/abstract\s+createMonster\s*\(\s*\)\s*:\s*Monster\b/.test(c.clean)) {
                return 'Declare the factory method with no body: `abstract createMonster(): Monster;`';
              }
              if (typeof c.g.MonsterFactory !== 'function') return 'No MonsterFactory class found yet.';
            }
          },
          {
            name: 'spawnWave() calls this.createMonster() once per monster',
            run: function (c) {
              var p = probeFactory(c);
              if (typeof p.factory.spawnWave !== 'function') {
                return 'No spawnWave() method on MonsterFactory yet.';
              }
              var wave = p.factory.spawnWave(3);
              if (!Array.isArray(wave)) {
                return 'spawnWave(3) should return an array of monsters, but returned ' +
                  JSON.stringify(wave) + '.';
              }
              if (p.made.length === 0) {
                return 'spawnWave(3) never called this.createMonster(). The base factory must not ' +
                  'name a monster itself — that choice belongs to the subclass.';
              }
              if (p.made.length !== 3) {
                return 'spawnWave(3) should call this.createMonster() 3 times — once per monster — ' +
                  'but called it ' + p.made.length + ' time' + (p.made.length === 1 ? '' : 's') + '.';
              }
              if (wave.length !== 3 || wave.some(function (m, i) { return m !== p.made[i]; })) {
                return 'spawnWave(3) should return the 3 monsters this.createMonster() made.';
              }
            }
          }
        ]
      },

      {
        title: 'Concrete Creators: one factory per monster',
        chip: 'role: Concrete Creator',
        body:
          '<p>Each <b>Concrete Creator</b> extends <code>MonsterFactory</code> and overrides ' +
          '<code>createMonster()</code> to return one kind of monster. That is <i>all</i> it does — ' +
          '<code>spawnWave()</code> is inherited. <b>Write both:</b></p><ul>' +
          '<li><code>class GoblinFactory extends MonsterFactory</code> — <code>createMonster()</code> ' +
            'returns <code>new Goblin()</code></li>' +
          '<li><code>class DragonFactory extends MonsterFactory</code> — <code>createMonster()</code> ' +
            'returns <code>new Dragon()</code></li></ul>' +
          '<p class="why">Keep the return type <code>Monster</code>, not <code>Goblin</code>: ' +
          'callers were promised a monster and shouldn\'t start depending on which one. And return a ' +
          '<b>new</b> monster on every call — a wave that reuses one goblin <i>is</i> one goblin: hit ' +
          'it and the whole wave loses health.</p>' +
          '<p><b>Checkpoint:</b></p>' +
          '<pre class="snippet">const goblins = new GoblinFactory().spawnWave(2);\n' +
          'goblins[0].health -= 10;   // hit the first goblin\n\n' +
          'console.log(goblins[0].health, goblins[1].health);\n' +
          'console.log(new DragonFactory().createMonster());</pre>' +
          '<div class="expected">20 30\n' +
          'Dragon { name: \'dragon\', health: 300, damage: 50 }</div>' +
          '<p class="why">Only the goblin you hit lost health — two monsters, not one.</p>',
        checks: [
          {
            name: 'both factories extend MonsterFactory',
            run: function (c) {
              var names = ['GoblinFactory', 'DragonFactory'];
              for (var i = 0; i < names.length; i++) {
                var n = names[i];
                if (typeof c.g[n] !== 'function') return 'No ' + n + ' class found yet.';
                if (!new RegExp('class\\s+' + n + '\\s+extends\\s+MonsterFactory\\b').test(c.clean)) {
                  return 'Declare `class ' + n + ' extends MonsterFactory`.';
                }
                if (!(new c.g[n]() instanceof c.g.MonsterFactory)) {
                  return n + ' should be a MonsterFactory — extend it rather than re-implementing it.';
                }
              }
            }
          },
          {
            name: 'createMonster() still promises a Monster',
            run: function (c) {
              var m = c.clean.match(/createMonster\s*\(\s*\)\s*:\s*(Goblin|Dragon)\b/);
              if (m) {
                return 'One createMonster() is annotated `: ' + m[1] + '`. Keep the promise as ' +
                  '`createMonster(): Monster` — narrowing it lets callers start depending on the ' +
                  'concrete monster, which is the coupling the pattern exists to remove.';
              }
            }
          },
          {
            name: 'each factory creates its own monster',
            run: function (c) {
              var pairs = [['GoblinFactory', 'Goblin', c.expect.goblin],
                           ['DragonFactory', 'Dragon', c.expect.dragon]];
              for (var i = 0; i < pairs.length; i++) {
                var made = new c.g[pairs[i][0]]().createMonster();
                var msg = monsterWrong(made, pairs[i][2], pairs[i][0] + '.createMonster()');
                if (msg) return msg;
                if (!(made instanceof c.g[pairs[i][1]])) {
                  return pairs[i][0] + '.createMonster() should return `new ' + pairs[i][1] + '()`.';
                }
              }
            }
          },
          {
            name: 'spawnWave() gets a separate monster for every slot',
            run: function (c) {
              var pairs = [['GoblinFactory', c.expect.goblin], ['DragonFactory', c.expect.dragon]];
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
                    'createMonster() must create a new monster on every call.';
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
        options: ['in the base factory, unimplemented', 'in the product, as a field',
                  'in the client, as a helper', 'in a module, as a function'],
        answer: 0,
        explain: 'The base factory declares it and calls it; subclasses decide what it returns. A ' +
          'single factory with a <code>switch</code> is a "simple factory", not this pattern.'
      },
      {
        q: 'To add spiders, you…',
        options: ['add two classes, edit nothing', 'add a case to a switch',
                  'add a field to Monster', 'add a method to MonsterFactory'],
        answer: 0,
        explain: 'A <code>Spider</code>, and a <code>SpiderFactory</code> whose ' +
          '<code>createMonster()</code> returns one. <code>Monster</code>, ' +
          '<code>MonsterFactory</code> and <code>spawnWave()</code> stay untouched — that is what ' +
          'the pattern buys over the <code>switch</code>.'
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
