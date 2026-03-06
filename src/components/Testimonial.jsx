import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import img from "../assets/img/reviews2.png";
import { FaRegStar, FaStar } from "react-icons/fa";

const testimonials = [
  {
    id: 4,
    name: "Brian Mwangi",
    text: "The similarity report was detailed and easy to understand. Delivery was faster than I expected. Highly professional service.",
    rating: 5,
    avatar: "src/assets/img/reviews/1.png",
    role: "Client",
  },
  {
    id: 5,
    name: "Mercy Wanjiku",
    text: "Very reliable platform. I received my AI and plagiarism report within minutes. Clean and accurate results.",
    rating: 5,
    avatar: "src/assets/img/reviews/2.png",
    role: "Client",
  },
  {
    id: 6,
    name: "Kevin Otieno",
    text: "As a reseller, the turnaround time helps me serve my customers efficiently. The reports are well formatted.",
    rating: 5,
    avatar: "src/assets/img/reviews/3.png",
    role: "Reseller",
  },
  {
    id: 7,
    name: "Faith Njeri",
    text: "The process was smooth from upload to download. I appreciate the transparency in the similarity percentages.",
    rating: 4,
    avatar: "src/assets/img/reviews/4.png",
    role: "Client",
  },
  {
    id: 8,
    name: "Samuel Kiptoo",
    text: "Fast, secure, and very professional. I’ve used it multiple times and it never disappoints.",
    rating: 5,
    avatar: "src/assets/img/reviews/6.png",
    role: "Client",
  },
  {
    id: 9,
    name: "Esther Akinyi",
    text: "The AI detection breakdown was very helpful for my academic submission. Excellent support team as well.",
    rating: 5,
    avatar: "src/assets/img/reviews/5.png",
    role: "Client",
  },
  {
    id: 10,
    name: "Daniel Mutua",
    text: "As a reseller, I value consistency. Every report is delivered on time and formatted professionally.",
    rating: 5,
    avatar: "src/assets/img/reviews/10.png",
    role: "Reseller",
  },
  {
    id: 11,
    name: "Caroline Chebet",
    text: "The interface is clean and easy to use. Uploading and tracking progress feels seamless.",
    rating: 4,
    avatar: "src/assets/img/reviews/8.png",
    role: "Client",
  },
  {
    id: 12,
    name: "Joseph Karanja",
    text: "Reliable service with accurate similarity results. It has saved me a lot of time.",
    rating: 5,
    avatar: "src/assets/img/reviews/9.png",
    role: "Client",
  },
  {
    id: 13,
    name: "Grace Wairimu",
    text: "Very impressed with the quick delivery. The reports look exactly like official checks.",
    rating: 5,
    avatar: "src/assets/img/reviews/7.png",
    role: "Client",
  },
];

const Testimonial = () => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 400,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4200,
    arrows: false,
    adaptiveHeight: true,
  };

  const Stars = ({ rating }) => (
    <div className="flex items-center gap-1 text-yellow-400 text-sm">
      {[...Array(5)].map((_, i) =>
        i < rating ? <FaStar key={i} /> : <FaRegStar key={i} />,
      )}
    </div>
  );

  return (
    <section
      id="reviews"
      className="relative bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 py-12 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-14 overflow-hidden"
    >
      {/* Background accents */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-25 dark:opacity-15"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,165,0,0.30), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-20 dark:opacity-10"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,99,71,0.26), transparent 70%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Main grid */}
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* LEFT: Image + headline */}
          <div className="lg:col-span-5 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 border border-orange-200/70 dark:border-white/10 bg-orange-50/70 dark:bg-white/5 text-orange-600 dark:text-orange-300 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Reviews
            </div>

            <h3 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]">
              People love the{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                speed & clarity
              </span>
              .
            </h3>

            <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-xl">
              Premium experience. Quick turnaround. Clean reports. Here’s what
              users say after using the service.
            </p>

            <div className="mt-7 flex justify-center lg:justify-start">
              <img
                src={img}
                alt="Reviews Illustration"
                className="w-[85%] sm:w-[70%] lg:w-full max-w-[420px] rounded-3xl shadow-2xl shadow-black/5 dark:shadow-black/40"
              />
            </div>
          </div>

          {/* RIGHT: Gradient panel + floating card slider */}
          <div className="lg:col-span-7 min-w-0">
            <div className="relative rounded-3xl p-5 sm:p-7 lg:p-10 border border-orange-200/70 dark:border-white/10 overflow-hidden">
              {/* Panel background */}
              <div
                aria-hidden
                className="absolute inset-0 opacity-100 dark:opacity-90"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,165,0,0.18), rgba(255,255,255,0.9) 45%, rgba(255,99,71,0.14))",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden dark:block"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,165,0,0.10), rgba(255,255,255,0.05) 45%, rgba(255,99,71,0.10))",
                }}
              />

              {/* content */}
              <div className="relative">
                {/* top meta row */}
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                      What they say
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Verified testimonials
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/70 dark:bg-white/5 border border-orange-200/70 dark:border-white/10 px-3 py-1">
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                      Avg.
                    </span>
                    <Stars rating={5} />
                  </div>
                </div>
                <div className="min-w-0 overflow-hidden">
                  <Slider {...settings}>
                    {testimonials.map((review) => (
                      <div key={review.id} className="px-1 sm:px-2">
                        {/* floating card */}
                        <div className="rounded-3xl bg-white/80 dark:bg-[#1f1d2b]/70 backdrop-blur border border-orange-200/70 dark:border-white/10 shadow-2xl shadow-orange-500/10 p-6 sm:p-7">
                          {/* quote */}
                          <div className="text-5xl leading-none font-black text-orange-500/25 dark:text-orange-300/15">
                            “
                          </div>

                          <p className="mt-2 text-base sm:text-lg leading-relaxed text-gray-900 dark:text-gray-100">
                            {review.text}
                          </p>

                          <div className="mt-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={review.avatar}
                                alt={review.name}
                                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover ring-2 ring-orange-200/70 dark:ring-white/10"
                              />
                              <div className="min-w-0">
                                <h4 className="font-bold text-gray-900 dark:text-white leading-tight">
                                  {review.name}
                                </h4>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  {review.role}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <Stars rating={review.rating} />
                              <div className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">
                                {review.rating}.0 / 5.0
                              </div>
                            </div>
                          </div>

                          {/* accent line */}
                          <div className="mt-6 h-1 w-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 opacity-80" />
                        </div>
                      </div>
                    ))}
                  </Slider>
                </div>

                {/* small footer */}
                <p className="mt-5 text-xs text-gray-700/80 dark:text-gray-300/70">
                  Tip: You can share your reviews after being an active member.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional slick dots styling:
        .slick-dots li button:before { font-size: 10px; opacity: .25; }
        .slick-dots li.slick-active button:before { opacity: 1; }
      */}
    </section>
  );
};

export default Testimonial;
