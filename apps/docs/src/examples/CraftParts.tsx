import type { ParentProps } from 'solid-js'
import { Slider } from 'emspace'

export function Adjustment(props: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  update: (value: number) => void
}) {
  return (
    <label class="cr-adjust">
      <span>
        {props.label}
        <span aria-hidden="true">{props.value} px</span>
      </span>
      <Slider
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        aria-valuetext={props.value + ' pixels'}
        onInput={(event) => props.update(event.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

export function Sample(props: ParentProps<{ label: string; detail: string }>) {
  return (
    <figure>
      <div class="cr-specimen">{props.children}</div>
      <figcaption>
        {props.label}
        <span>{props.detail}</span>
      </figcaption>
    </figure>
  )
}
