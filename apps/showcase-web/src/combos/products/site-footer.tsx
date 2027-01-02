import { SiteFooter } from "../../components/site-footer";
import { Framed } from "../../row";
import { FOOTER } from "../../samples/site";

export function SiteFooterDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Framed>
        <SiteFooter {...FOOTER} />
      </Framed>
      <Framed>
        <SiteFooter copyright={FOOTER.copyright} legal={FOOTER.legal.slice(0, 2)} />
      </Framed>
    </div>
  );
}
