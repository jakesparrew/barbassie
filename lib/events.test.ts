// lib/events.test.ts
import { describe, it, expect } from "vitest"
import { getStatus, carouselEventsFor, featuredEventIndex, type EventItem } from "./events"

const ev = (over: Partial<EventItem> & Pick<EventItem, "id" | "dateStart" | "dateEnd">): EventItem => ({
  title: over.id,
  image: `/events/${over.id}.webp`,
  ...over,
})

const past = ev({ id: "past", dateStart: "2026-10-22", dateEnd: "2026-10-30" })
const running = ev({ id: "running", dateStart: "2026-12-01", dateEnd: "2026-12-17" })
const soon = ev({ id: "soon", dateStart: "2026-12-20", dateEnd: "2026-12-26" })
const later = ev({ id: "later", dateStart: "2027-01-05", dateEnd: "2027-01-06" })
const oneOff = ev({
  id: "one-off",
  dateStart: "2026-12-01",
  dateEnd: "2026-12-17",
  hideWhenFinished: true,
})

describe("getStatus", () => {
  it("is upcoming before the start date", () => {
    expect(getStatus(running, "2026-11-30")).toBe("upcoming")
  })
  it("is currently on the first and last day inclusive", () => {
    expect(getStatus(running, "2026-12-01")).toBe("currently")
    expect(getStatus(running, "2026-12-17")).toBe("currently")
  })
  it("is finished the day after the end date", () => {
    expect(getStatus(running, "2026-12-18")).toBe("finished")
  })
})

describe("carouselEventsFor", () => {
  const all = [past, oneOff, soon]

  it("keeps a one-off campaign while it runs", () => {
    const ids = carouselEventsFor(all, "2026-12-17").map((e) => e.id)
    expect(ids).toContain("one-off")
  })

  it("drops a one-off campaign once it has finished", () => {
    const ids = carouselEventsFor(all, "2026-12-18").map((e) => e.id)
    expect(ids).not.toContain("one-off")
    // Ordinary finished events stay in the archive.
    expect(ids).toEqual(["past", "soon"])
  })

  it("leaves events without the flag alone", () => {
    expect(carouselEventsFor([past, soon], "2027-02-01").map((e) => e.id)).toEqual(["past", "soon"])
  })
})

describe("featuredEventIndex", () => {
  it("prefers an event running right now", () => {
    const list = [past, soon, running]
    expect(featuredEventIndex(list, "2026-12-02")).toBe(list.indexOf(running))
  })

  it("falls back to the soonest upcoming when nothing is running", () => {
    const list = [past, later, soon]
    expect(featuredEventIndex(list, "2026-12-18")).toBe(list.indexOf(soon))
  })

  it("falls back to the most recently finished when nothing is ahead", () => {
    const older = ev({ id: "older", dateStart: "2026-05-11", dateEnd: "2026-05-31" })
    const list = [older, past]
    expect(featuredEventIndex(list, "2027-03-01")).toBe(list.indexOf(past))
  })

  it("returns -1 for an empty list", () => {
    expect(featuredEventIndex([], "2026-12-02")).toBe(-1)
  })
})
