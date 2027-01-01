import { Testimonial } from "../../components/testimonial";
import portrait from "../../assets/photos/portrait-05.jpg";
import { White } from "../../row";
import { FEATURED_VOICE, VOICES } from "../../samples/home";

export function TestimonialDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Testimonial variant="featured" {...FEATURED_VOICE} />
      <div className="grid gap-6 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
        {VOICES.slice(0, 2).map((voice) => (
          <Testimonial key={voice.name} {...voice} />
        ))}
        <Testimonial {...FEATURED_VOICE} variant="card" avatar={portrait} />
      </div>
      <White>
        {VOICES.slice(0, 1).map((voice) => (
          <Testimonial key={voice.name} variant="plain" {...voice} />
        ))}
      </White>
    </div>
  );
}
