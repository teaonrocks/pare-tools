// Sample data and markup for the app examples. These run at build time, so the page works without
// scripts, and again in the browser to keep the month and countdowns current.

type CalendarEvent = {
	day: number;
	span: number;
	title: string;
	colour: string;
	place: string;
	time?: string;
	ends?: string;
};

function monthEvents(year: number, month: number): CalendarEvent[] {
	// Anchor to the second Saturday so the sample weekend always lands on one.
	const saturday = 14 - new Date(year, month, 1).getDay();
	return [
		{ day: saturday, span: 2, title: "Harbour Lights", colour: "blue", place: "Festival lawn · Work" },
		{ day: saturday, span: 1, title: "Soundcheck", time: "2:00 PM", ends: "3:30 PM", colour: "orange", place: "Main stage · Work" },
		{ day: saturday - 10, span: 1, title: "Lunch with Maya", time: "12:30 PM", ends: "1:30 PM", colour: "green", place: "Corner café · Home" },
		{ day: saturday - 4, span: 3, title: "Studio Nine showcase", colour: "red", place: "Rehearsal room · Work" },
		{ day: saturday + 5, span: 1, title: "Dentist", time: "9:15 AM", ends: "10:00 AM", colour: "green", place: "Dental clinic · Home" },
		{ day: saturday + 10, span: 1, title: "Load-in", time: "8:00 AM", ends: "11:00 AM", colour: "orange", place: "Northside · Work" },
	].filter((event) => event.day > 0);
}

const row = (colour: string, top: string, bottom: string, title: string, detail: string) =>
	`<div class="row" style="--c:var(--${colour})"><span class="when">${top}<small>${bottom}</small></span><span class="rail"></span><span class="what"><b>${title}</b><small>${detail}</small></span></div>`;

// Without a chosen day, the month opens on the sample weekend.
export function monthMarkup(now: Date, chosen?: number) {
	const year = now.getFullYear();
	const month = now.getMonth();
	const count = new Date(year, month + 1, 0).getDate();
	const offset = (new Date(year, month, 1).getDay() + 6) % 7;
	const events = monthEvents(year, month);
	const selected = chosen ?? events[0].day;
	const on = (day: number) => events.filter((event) => day >= event.day && day < event.day + event.span);

	let weeks = "";
	for (let first = 1 - offset; first <= count; first += 7) {
		const from = Math.max(first, 1);
		const to = Math.min(first + 6, count);
		let cells = "";
		for (let day = first; day < first + 7; day++) {
			if (day < from || day > to) {
				cells += "<span></span>";
				continue;
			}
			const label = new Date(year, month, day).toLocaleDateString("en-SG", { weekday: "long", day: "numeric", month: "long" });
			const names = on(day).map((event) => event.title).join(", ") || "No events";
			const classes = ["day", day - first > 4 && "weekend", day === now.getDate() && "today"].filter(Boolean).join(" ");
			cells += `<button type="button" class="${classes}" data-day="${day}" aria-pressed="${day === selected}" aria-label="${label}. ${names}"><i>${day}</i></button>`;
		}
		const rows: [number, number][][] = [];
		const bars = events.map((event) => {
			const start = Math.max(event.day, from);
			const end = Math.min(event.day + event.span - 1, to);
			if (start > end) return "";
			let line = 0;
			while (rows[line]?.some(([a, b]) => start <= b && end >= a)) line++;
			(rows[line] ??= []).push([start, end]);
			return `<div class="bar${event.time ? "" : " allday"}" aria-hidden="true" style="--c:var(--${event.colour});--row:${line};--col:${start - first};--span:${end - start + 1}"><span>${event.title}</span></div>`;
		}).join("");
		weeks += `<div class="week" style="--from:${from - first};--count:${to - from + 1}">${cells}${bars}</div>`;
	}

	const title = now.toLocaleDateString("en-SG", { month: "long", year: "numeric" });
	const days = [..."MTWTFSS"].map((day) => `<span>${day}</span>`).join("");
	const agenda = on(selected).map((event) => row(event.colour, event.time ?? "All day", event.ends ?? "", event.title, event.place)).join("");
	return `<h3>${title}</h3><div class="days" aria-hidden="true">${days}</div>${weeks}<div class="agenda">${agenda || "<p>No events</p>"}</div>`;
}

const BUSES = [
	{ number: "3", to: "Tampines Int", load: "Seats available", times: [3, 14, 26] },
	{ number: "5", to: "Bt Merah Int", load: "Standing room", times: [6, 13, 21] },
	{ number: "17", to: "Bedok Int", load: "Seats available", times: [9, 19, 30] },
];

// Sample timings count down from when the page opened, then come round again.
export function busMarkup(minutesPassed = 0) {
	return BUSES.map((bus) => {
		const [next, ...later] = bus.times.map((time) => (((time - minutesPassed) % 36) + 36) % 36).sort((a, b) => a - b);
		const countdown = next === 0 ? "<b>Now</b>" : `<b>${next}</b> <small>min</small>`;
		return `<div class="bus"><span class="plate">${bus.number}</span><span class="to"><span>${bus.to}</span><small>${bus.load}</small></span><span class="in">${countdown}<small>then ${later.join(", ")}</small></span></div>`;
	}).join("");
}

export const invoiceMarkup = [
	["blue", "Jun 14", "Jun 28", "Harbour Lights Festival", "$1,280.00", "Sent · #INV-0024"],
	["green", "Jun 7", "Jun 21", "Studio Nine Dance", "$450.00", "Paid · #INV-0023"],
	["red", "May 17", "May 31", "Northside Productions", "$860.50", "Overdue · #INV-0022"],
	["draft", "May 10", "May 24", "Maya Tan", "$180.00", "Draft · #INV-0021"],
].map(([colour, issued, due, client, total, detail]) =>
	row(colour, issued, `Due ${due}`, `<span>${client}</span><span>${total}</span>`, detail),
).join("");
