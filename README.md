# chunpeng-chang.github.io

Personal website, built with [Jekyll](https://jekyllrb.com/). Based on a trimmed-down copy of the
[al-folio](https://github.com/alshedivat/al-folio) theme (MIT, see [LICENSE](LICENSE)).

## Where things are

| To change                          | Edit                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------- |
| Bio on the front page              | `_pages/about.md`                                                         |
| Career timeline                    | `_data/timeline.yml`, logos in `assets/img/timeline/`                     |
| News                               | add a file to `_news/`                                                    |
| Publications                       | `_bibliography/papers.bib`, preview images in `assets/img/publication_preview/` |
| Venue badges, coauthor links       | `_data/venues.yml`, `_data/coauthors.yml`                                 |
| Name, email, social links          | `_config.yml`                                                             |
| Colors and styles                  | `_sass/`                                                                  |

A new page is a Markdown file in `_pages/` with `layout: page`, a `title` and a `permalink`. Add `nav: true`
and a `nav_order` to list it in the menu.

Images are published exactly as they are, so shrink them first (WebP, about 500 px wide for previews).
`_originals/` holds full-size sources and is not published.

## Preview locally

Needs Ruby 3.3:

```bash
bundle install
bundle exec jekyll serve
```

Or with Docker:

```bash
docker run --rm -it -v "$PWD":/site -w /site -p 4000:4000 ruby:3.3 sh -c "bundle install && bundle exec jekyll serve --host 0.0.0.0"
```

Pushing to `main` builds and publishes the site through GitHub Actions.
