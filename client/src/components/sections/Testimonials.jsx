
import { ArrowLeft, ArrowRight, Star } from "lucide-react";

const reviews = [
  {
    name: "Sarthak Jain",
    college: "B.Tech, MANIT Bhopal",
    initials: "SJ",
    quote:
      "Ghumi-Go makes it easier to connect with people on campus and plan a ride without the usual hassle.",
  },
  {
    name: "Aditya raj",
    college: "B.TECH MANIT BHOPAL",
    initials: "DP",
    quote:
      "A simple idea that makes campus mobility feel more accessible. I love having more ways to explore.",
  },
  {
    name: "Abhinav Gupta",
    college: "B.TECH MANIT BHOPAL",
    initials: "AG",
    quote:
      "A simple idea that makes campus mobility feel more accessible. I love having more ways to explore.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#202522] py-16 text-[#f4f0e8] sm:py-20">
      <div className="site-container">
        <div className="grid gap-9 lg:grid-cols-[0.8fr_1.2fr_0.9fr] lg:items-center">

          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[1.5px] text-[#c6ad91]">
              WHAT OUR RIDERS SAY
            </p>

            <h2 className="font-display text-[clamp(2.5rem,4vw,3.7rem)] leading-[0.98]">
              Real Stories.
              <br />
              Real Rides.
            </h2>

            <div className="mt-7 flex gap-2">
              <button
                aria-label="Previous testimonials"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40"
              >
                <ArrowLeft size={15} />
              </button>

              <button
                aria-label="Next testimonials"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {reviews.map((review) => (
            <article
              key={review.initials}
              className="flex h-full min-h-[220px] flex-col justify-between rounded-xl bg-[#f4f0e8] p-6 text-[#202522]"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9c9b6] text-xs font-extrabold">
                    {review.initials}
                  </span>

                  <div>
                    <h3 className="text-xs font-extrabold">
                      {review.name}
                    </h3>

                    <p className="mt-1 text-[9px] text-[#77716a]">
                      {review.college}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[12px] leading-6 text-[#494942]">
                  “{review.quote}”
                </p>
              </div>

              <div className="mt-4 flex gap-1 text-[#d69a39]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                ))}
              </div>
            </article>
          ))}

        </div>
      </div>
    </section>
  );
}
