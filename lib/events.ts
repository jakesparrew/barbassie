// lib/events.ts
import eventsData from "@/content/events.json"
import type { Popup } from "./popup"

export type EventStatus = "finished" | "currently" | "upcoming"

export type EventItem = {
  id: string
  title: string
  subtitle?: string
  image: string
  video?: string
  image2?: string
  /** External link the poster opens, e.g. a sign-up form. */
  href?: string
  /**
   * Drop out of the carousel once finished. For one-off campaigns that should
   * show while they run but not join the venue's history afterwards.
   */
  hideWhenFinished?: boolean
  dateStart: string
  dateEnd: string
}

export const allEvents = eventsData as EventItem[]

/**
 * What the carousel shows on a given day: everything except one-off campaigns
 * that have already finished. Depends on the date, so it is a function rather
 * than a constant.
 */
export const carouselEventsFor = (events: EventItem[], today: string): EventItem[] =>
  events.filter((event) => !(event.hideWhenFinished && getStatus(event, today) === "finished"))

/**
 * Date-driven, so an event moves between states on its own: "upcoming" before
 * it starts, "currently" while it runs, "finished" the day after it ends.
 */
export const getStatus = (event: EventItem, today: string): EventStatus => {
  if (today > event.dateEnd) return "finished"
  if (today < event.dateStart) return "upcoming"
  return "currently"
}

/**
 * Index of the event to feature, in order of preference: one running right
 * now, else the upcoming one that starts soonest, else the most recently
 * finished so the section is never empty. Returns -1 only for an empty list.
 */
export const featuredEventIndex = (events: EventItem[], today: string): number => {
  let currentIdx = -1
  let nextIdx = -1
  let nextStart = ""
  let finishedIdx = -1
  let finishedEnd = ""
  events.forEach((event, i) => {
    const status = getStatus(event, today)
    if (status === "currently") {
      if (currentIdx === -1) currentIdx = i
    } else if (status === "upcoming") {
      if (nextIdx === -1 || event.dateStart < nextStart) {
        nextIdx = i
        nextStart = event.dateStart
      }
    } else if (finishedIdx === -1 || event.dateEnd > finishedEnd) {
      finishedIdx = i
      finishedEnd = event.dateEnd
    }
  })
  if (currentIdx !== -1) return currentIdx
  if (nextIdx !== -1) return nextIdx
  return finishedIdx
}

/** Build the Popup shape PopupModal expects from a carousel event. */
export const eventToPopup = (event: EventItem): Popup => {
  const alt = event.subtitle ? `${event.title} — ${event.subtitle}` : event.title
  return {
    active: true,
    kind: "poster",
    image: event.image,
    video: event.video,
    image2: event.image2,
    href: event.href,
    imageAlt: { en: alt, nl: alt, fr: alt },
    dateStart: event.dateStart,
    dateEnd: event.dateEnd,
    title: { en: event.title, nl: event.title, fr: event.title },
    subtitle: event.subtitle
      ? { en: event.subtitle, nl: event.subtitle, fr: event.subtitle }
      : undefined,
  }
}
