# Website journey contract

A visitor should always know where they are, what they can do there, and where to go next. These ten rules hold for
every page of the website, the ones that exist and the ones to come. Read them before you add or change a page.

1. Every page has the same menu, in the same order: Docs, Styles, Themes, Widgets, then Search. The page you are on is
   marked. The links live in one file, `src/lib/site/menu.ts`. The two generators are tools with a bar of their own;
   theirs leads back to the page they belong to and to the documentation.
2. Every page answers three questions on its first screen, on a computer and on a phone: what is this, what can I do
   here, and how do I start.
3. A screen has one main button. Its words say what happens when you press it.
4. Every page ends with a next step. A page that ends in nothing is not finished.
5. The code of a component is at most two clicks away from any page, through the search.
6. Nothing links to a page that isn't ready. The link comes with the page, not before it.
7. What a visitor picks is kept: the style, the theme, light or dark, and unfinished work in a generator.
8. Code never comes alone. It says where to paste it, and one click copies it.
9. The page answers a click or a drag within 100 milliseconds, on a slow computer too. Motion never holds up reading or
   clicking.
10. Everything works with the keyboard and on a phone 360 pixels wide.

Beauty stays a rule of its own. Where the two disagree, the visitor's next step must be visible first.

`tests/browser/journey.e2e.ts` checks rules 1, 4, 5, 6, 7, 8 and 10 on the finished site. Rules 2, 3 and 9 need eyes and
a stopwatch: look at the first screen of a new page on a computer and on a phone, and measure each new control that
moves something large.
