import { createSignal } from 'solid-js'
import { Button, Dialog, Field, Icon, Textarea } from 'emspace'
import { themes } from './themes'
import fuji from './fuji.svg'
import './Journal.css'

const pages = [
  'At five the little boats were still tied to the shore. The lake was so calm that I could count the streaks of snow on Fuji without looking up.',
  'A man in a red coat undid the knot on the nearest boat. For a moment there were two of him. Then he pushed off, and the mountain broke into a hundred blue pieces.',
]

export function Journal() {
  const [page, setPage] = createSignal(0)
  const [large, setLarge] = createSignal(false)
  const [open, setOpen] = createSignal(false)
  const [notes, setNotes] = createSignal(pages.map(() => ''))
  const note = () => notes()[page()]
  const [draft, setDraft] = createSignal('')

  return (
    <article class="offprint" aria-label="Offprint" {...themes.journal}>
      <div class="offprint-top">
        <strong>Offprint</strong>
        <Button
          tone="ghost"
          size="sm"
          aria-label="Large text"
          aria-pressed={large() ? 'true' : 'false'}
          onClick={() => setLarge((v) => !v)}
        >
          Aa
        </Button>
        <Button
          tone="ghost"
          size="sm"
          onClick={() => {
            setDraft(note())
            setOpen(true)
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          >
            <path d="M11 3H3v14h14v-8M15 2l3 3-8 8H7v-3z" />
          </svg>
          {note() ? 'Edit note' : 'Add note'}
        </Button>
      </div>
      <div class="offprint-spread">
        <img
          src={fuji}
          alt="A boat crosses the reflection of Mount Fuji on Lake Shōji at sunrise."
          width="480"
          height="520"
        />
        <div class="offprint-page" data-large={large() ? 'true' : 'false'}>
          <div class="offprint-place">Lake Shōji, Japan</div>
          <h2>
            A mountain
            <br />
            <em>in the water</em>
          </h2>
          <p aria-live="polite">{pages[page()]}</p>
          {note() && (
            <aside class="offprint-margin" aria-label="Page note">
              {note()}
            </aside>
          )}
          <div class="offprint-foot">
            <span>0{page() + 1} &nbsp;/&nbsp; 02</span>
            <Button tone="ghost" onClick={() => setPage((v) => 1 - v)}>
              {page() ? <Icon name="chevronLeft" size={16} /> : null}
              {page() ? 'First page' : 'Next page'}
              {page() ? null : <Icon name="arrowRight" size={16} />}
            </Button>
          </div>
        </div>
      </div>
      <Dialog
        open={open()}
        onClose={() => setOpen(false)}
        title={'Reading note · Page ' + (page() + 1)}
      >
        <form
          class="offprint-note"
          onSubmit={(e) => {
            e.preventDefault()
            setNotes((list) =>
              list.map((value, index) => (index === page() ? draft().trim() : value)),
            )
            setOpen(false)
          }}
        >
          <Field
            label="A mountain in the water"
            description="Each page has its own note until you leave or reload."
          >
            {(attrs) => (
              <Textarea
                {...attrs}
                autofocus
                rows={6}
                placeholder="What caught your eye?"
                value={draft()}
                onInput={(e) => setDraft(e.currentTarget.value)}
              />
            )}
          </Field>
          <div>
            <Button tone="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!note() && !draft().trim()}>
              {note() && !draft().trim() ? 'Remove note' : 'Save note'}
            </Button>
          </div>
        </form>
      </Dialog>
    </article>
  )
}
