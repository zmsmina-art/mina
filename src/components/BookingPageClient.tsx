"use client";

import { useState, type ComponentType } from "react";
import LandscapePrint from "./LandscapePrint";
import { Calendar, ArrowUpRight } from "lucide-react";

type BookingModalProps = {
  open: boolean;
  onClose: () => void;
};

let bookingModalLoader: Promise<ComponentType<BookingModalProps>> | null = null;

async function loadBookingModal(): Promise<ComponentType<BookingModalProps>> {
  if (!bookingModalLoader) {
    bookingModalLoader = import("@/components/BookingModal").then(
      (module) => module.BookingModal,
    );
  }
  return bookingModalLoader;
}

export default function BookingPageClient() {
  const [open, setOpen] = useState(false);
  const [BookingModalDialog, setBookingModalDialog] =
    useState<ComponentType<BookingModalProps> | null>(null);

  const handleOpen = async () => {
    if (!BookingModalDialog) {
      const modal = await loadBookingModal();
      setBookingModalDialog(() => modal);
    }
    setOpen(true);
  };

  return (
    <div className="mm-booking">
      <main id="main-content" className="mm-book-page mm-wrap">
        <div className="mm-page-heading">
          <p className="mm-eyebrow">An open invitation</p>
          <h1>
            Good things start
            <br />
            <em>with a conversation.</em>
          </h1>
          <p className="mm-lede">
            Building something interesting? Working through a positioning
            problem? I keep a few slots open for founders and operators who want
            to think out loud together.
          </p>
          <div className="mm-book-details">
            <span>30 minutes</span>
            <span>Complimentary</span>
            <span>Founder to founder</span>
          </div>
          <button
            type="button"
            onClick={handleOpen}
            className="mm-button mm-button-blue"
          >
            <Calendar size={18} />
            Find a time <ArrowUpRight size={18} />
          </button>
          <p className="mm-book-email">
            Prefer email? <a href="mailto:mina@olunix.com">mina@olunix.com</a>
          </p>
        </div>
        <LandscapePrint scene="calling" />
      </main>

      {open && BookingModalDialog ? (
        <BookingModalDialog open={open} onClose={() => setOpen(false)} />
      ) : null}
    </div>
  );
}
