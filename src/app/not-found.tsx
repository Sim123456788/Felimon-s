import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="display text-8xl text-gold">404</p>
      <Image src="/products/site-rotation.webp" alt="" width={640} height={480} className="mx-auto my-6 aspect-[4/3] w-72 object-contain" />
      <h1 className="display text-3xl">This pair walked off</h1>
      <p className="mt-2 text-stone">The page you want isn’t here.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-primary">Back home</Link>
        <Link href="/collections/all" className="btn btn-secondary">Shop all</Link>
      </div>
    </div>
  );
}
