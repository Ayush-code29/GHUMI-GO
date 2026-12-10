
import { useQuery } from "@tanstack/react-query";
import { MessageSquareQuote, Star } from "lucide-react";

import { getPublicReviews } from "../../services/api";

function ReviewCard({ review }) {
  const name = review.reviewer?.name || "Ghumi-Go student";
  const bikeName = review.bike
    ? `${review.bike.brand} ${review.bike.model}`
    : "Campus ride";

  return (
    <article className="flex min-h-[250px] flex-col justify-between border border-white/10 bg-[#242824] p-6 sm:p-7">
      <div>
        <div className="flex items-center justify-between">
          <MessageSquareQuote
            size={25}
            strokeWidth={1.3}
            className="text-[#f29f32]"
          />

          <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={13}
                fill={index < review.rating ? "#f29f32" : "transparent"}
                stroke={index < review.rating ? "#f29f32" : "#77736b"}
              />
            ))}
          </div>
        </div>

        <p className="mt-7 text-[13px] leading-7 text-white/75">
          “{review.comment}”
        </p>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
        <div className="flex min-w-0 items-center gap-3">
          {review.reviewer?.profileImage?.url ? (
            <img
              src={review.reviewer.profileImage.url}
              alt=""
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f29f32] text-sm font-extrabold text-[#171714]">
              {name.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{name}</p>
            <p className="mt-1 truncate text-[10px] text-white/40">
              Verified rental experience
            </p>
          </div>
        </div>

        <p className="max-w-[110px] text-right text-[10px] leading-4 text-[#f29f32]">
          {bikeName}
        </p>
      </div>
    </article>
  );
}

export default function Testimonials() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["public-reviews"],
    queryFn: () => getPublicReviews({ page: 1, limit: 3 }),
  });

  const reviews = data?.data || [];

  return (
    <section className="bg-[#171714] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[2.5px] text-[#f29f32]">
              From actual rentals
            </p>

            <h2 className="font-display text-[clamp(2.8rem,5vw,4.6rem)] leading-[0.98] tracking-[-2px]">
              The ride
              <br />
              speaks for itself.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-white/50 lg:justify-self-end">
            Every review shown here comes from a completed rental on
            Ghumi-Go. Real experiences, shared by the people who took
            the ride.
          </p>
        </div>

        {isLoading && (
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-[250px] animate-pulse border border-white/10 bg-[#242824]"
              />
            ))}
          </div>
        )}

        {isError && (
          <p className="mt-10 border border-white/10 px-6 py-8 text-sm text-white/55">
            Reviews are temporarily unavailable. Please check back later.
          </p>
        )}

        {!isLoading && !isError && reviews.length === 0 && (
          <div className="mt-12 border border-white/10 bg-[#202522] px-6 py-10">
            <p className="font-display text-2xl">
              The first stories are yet to come.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/50">
              Once students complete rentals and share their experiences,
              their genuine reviews will appear here.
            </p>
          </div>
        )}

        {!isLoading && !isError && reviews.length > 0 && (
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
