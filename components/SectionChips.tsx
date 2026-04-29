"use client";

const SECTIONS: { id: string; label: string; hint: string }[] = [
  { id: "hero", label: "Hero", hint: "Top of page intro" },
  { id: "about", label: "About", hint: "Who you are" },
  { id: "services", label: "Services", hint: "What you offer" },
  { id: "menu", label: "Menu", hint: "Items & prices" },
  { id: "reviews", label: "Reviews", hint: "From Google" },
  { id: "gallery", label: "Gallery", hint: "Photo strip" },
  { id: "map", label: "Map", hint: "Where to find you" },
  { id: "hours", label: "Hours", hint: "When you're open" },
  { id: "contact", label: "Contact", hint: "Phone, email, address" },
  { id: "cta", label: "Call to action", hint: "Book / order / visit" },
  { id: "instagram", label: "Instagram", hint: "Placeholder for feed" },
  { id: "faq", label: "FAQ", hint: "Common questions" },
];

interface Props {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function SectionChips({ selected, onChange }: Props) {
  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <div className="chip-grid">
      {SECTIONS.map((s) => {
        const isSelected = selected.includes(s.id);
        return (
          <button
            type="button"
            key={s.id}
            onClick={() => toggle(s.id)}
            className={`chip ${isSelected ? "is-selected" : ""}`}
            aria-pressed={isSelected}
          >
            <strong>{s.label}</strong>
            <small>{s.hint}</small>
          </button>
        );
      })}
    </div>
  );
}
