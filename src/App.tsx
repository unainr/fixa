/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, Suspense } from "react";
import { Menu, ArrowRight, Star } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Image as DreiImage } from "@react-three/drei";
import { EffectComposer, Noise } from "@react-three/postprocessing";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

// --- WebGL Scene ---
const Scene = () => {
	const { viewport } = useThree();
	const groupRef = useRef<THREE.Group>(null);

	useFrame((state) => {
		if (groupRef.current) {
			const targetX = (state.mouse.x * viewport.width) / 30;
			const targetY = (state.mouse.y * viewport.height) / 30;

			groupRef.current.position.x = gsap.utils.interpolate(
				groupRef.current.position.x,
				targetX,
				0.05,
			);
			groupRef.current.position.y = gsap.utils.interpolate(
				groupRef.current.position.y,
				targetY,
				0.05,
			);
		}
	});

	return (
		<>
			<group ref={groupRef}>
				<DreiImage
					url="/image1.avif"
					scale={[viewport.width * 1.1, viewport.height * 1.1]}
					transparent
				/>
			</group>
			<EffectComposer>
				<Noise opacity={0.04} />
			</EffectComposer>
		</>
	);
};

// --- Magnetic Button Component ---
const Magnetic = ({ children }: { children: React.ReactElement }) => {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!ref.current) return;
		const xTo = gsap.quickTo(ref.current, "x", {
			duration: 1,
			ease: "elastic.out(1, 0.3)",
		});
		const yTo = gsap.quickTo(ref.current, "y", {
			duration: 1,
			ease: "elastic.out(1, 0.3)",
		});

		const mouseMove = (e: MouseEvent) => {
			const { clientX, clientY } = e;
			const { height, width, left, top } = ref.current!.getBoundingClientRect();
			const x = clientX - (left + width / 2);
			const y = clientY - (top + height / 2);
			xTo(x * 0.3);
			yTo(y * 0.3);
		};

		const mouseLeave = () => {
			xTo(0);
			yTo(0);
		};

		ref.current.addEventListener("mousemove", mouseMove);
		ref.current.addEventListener("mouseleave", mouseLeave);

		return () => {
			ref.current?.removeEventListener("mousemove", mouseMove);
			ref.current?.removeEventListener("mouseleave", mouseLeave);
		};
	}, []);

	return React.cloneElement(children, ref);
};

// --- Custom Cursor Component ---
const Cursor = () => {
	const cursorRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const xTo = gsap.quickTo(cursorRef.current, "x", {
			duration: 0.15,
			ease: "power3",
		});
		const yTo = gsap.quickTo(cursorRef.current, "y", {
			duration: 0.15,
			ease: "power3",
		});

		const move = (e: MouseEvent) => {
			xTo(e.clientX);
			yTo(e.clientY);
		};

		window.addEventListener("mousemove", move);
		return () => window.removeEventListener("mousemove", move);
	}, []);

	return (
		<div
			ref={cursorRef}
			className="fixed top-0 left-0 w-4 h-4 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference -translate-x-1/2 -translate-y-1/2"
		/>
	);
};

export default function App() {
	const heroRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLHeadingElement>(null);
	const navRef = useRef<HTMLElement>(null);
	const bottomBarRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const lenis = new Lenis({
			duration: 1.2,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
		});

		lenis.on("scroll", ScrollTrigger.update);

		gsap.ticker.add((time) => {
			lenis.raf(time * 1000);
		});
		gsap.ticker.lagSmoothing(0);

		const ctx = gsap.context(() => {
			// --- Load Animation ---
			const tl = gsap.timeline();
			gsap.set(navRef.current, { y: -50, opacity: 0 });
			gsap.set(bottomBarRef.current, { y: 50, opacity: 0 });

			if (textRef.current) {
				const lines = textRef.current.children;
				tl.fromTo(
					lines,
					{ y: 100, opacity: 0, rotateZ: 2 },
					{
						y: 0,
						opacity: 1,
						rotateZ: 0,
						duration: 1.2,
						stagger: 0.15,
						ease: "power4.out",
					},
					0.5,
				);
			}

			tl.to(
				[navRef.current, bottomBarRef.current],
				{
					y: 0,
					opacity: 1,
					duration: 1,
					ease: "power3.out",
					stagger: 0.2,
				},
				1,
			);

			// --- ScrollTrigger Animations ---
			// 1. Pull-away effect for the hero canvas
			gsap.to(heroRef.current, {
				scale: 0.92,
				borderRadius: "40px",
				filter: "brightness(0.4)",
				ease: "none",
				scrollTrigger: {
					trigger: contentRef.current,
					start: "top bottom",
					end: "top top",
					scrub: true,
				},
			});

			// 2. Parallax text moving up faster than scroll
			gsap.to(textRef.current, {
				y: -150,
				opacity: 0,
				ease: "none",
				scrollTrigger: {
					trigger: contentRef.current,
					start: "top bottom",
					end: "top center",
					scrub: true,
				},
			});

			// 3. Fade out UI elements
			gsap.to([navRef.current, bottomBarRef.current], {
				y: -50,
				opacity: 0,
				ease: "none",
				scrollTrigger: {
					trigger: contentRef.current,
					start: "top bottom",
					end: "top center",
					scrub: true,
				},
			});

			// 4. Reveal animations for content sections
			gsap.utils.toArray(".reveal-up").forEach((elem: any) => {
				gsap.fromTo(
					elem,
					{ y: 60, opacity: 0 },
					{
						y: 0,
						opacity: 1,
						duration: 1,
						ease: "power3.out",
						scrollTrigger: {
							trigger: elem,
							start: "top 85%",
						},
					},
				);
			});

			// 5. Staggered reveal for feature cards
			gsap.fromTo(
				".feature-card",
				{ y: 60, opacity: 0 },
				{
					y: 0,
					opacity: 1,
					duration: 0.8,
					stagger: 0.15,
					ease: "power3.out",
					scrollTrigger: {
						trigger: ".features-grid",
						start: "top 80%",
					},
				},
			);
		});

		return () => {
			lenis.destroy();
			ctx.revert();
		};
	}, []);

	return (
		<div className="bg-[#0a0a0a] text-white font-sans cursor-none min-h-[500vh] overflow-x-hidden">
			<Cursor />

			{/* Fixed Hero Section */}
			<div className="h-[110vh] w-full fixed top-0 left-0 z-0 flex items-center justify-center p-4 pointer-events-none">
				<div
					ref={heroRef}
					className="relative w-full h-full overflow-hidden bg-[#111] origin-center pointer-events-auto">
					{/* WebGL Canvas */}
					<div className="absolute inset-0 z-0">
						<Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
							<Suspense fallback={null}>
								<Scene />
							</Suspense>
						</Canvas>
						<div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none" />
					</div>

					{/* Top Nav */}
					<nav
						ref={navRef}
						className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
						<Magnetic>
							<div className="flex items-center gap-6 bg-white text-black px-5 py-2.5 rounded-full shadow-lg cursor-none hover:scale-105 transition-transform">
								<span className="font-semibold tracking-tight text-lg">
									Fixa.
								</span>
								<Menu size={20} strokeWidth={2.5} />
							</div>
						</Magnetic>
					</nav>

					{/* Hero Content */}
					<main className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center px-4 pointer-events-none">
						<h1
							ref={textRef}
							className="text-[14vw] md:text-[11vw] leading-[0.85] tracking-tighter font-medium flex flex-col items-center">
							<span className="block overflow-hidden">
								<span className="block">Plan your day</span>
							</span>
							<span className="block overflow-hidden">
								<span className="block">
									without{" "}
									<em className="font-serif italic font-normal text-[15vw] md:text-[12vw] pr-2 md:pr-4">
										overwhelm
									</em>
								</span>
							</span>
						</h1>
						<p className="mt-8 text-base md:text-lg font-medium max-w-md text-white/90 leading-relaxed drop-shadow-md">
							Fixa is a simple, ADHD-friendly planner
							<br className="hidden md:block" /> that turns your thoughts into a
							clear plan
						</p>
					</main>

					{/* Bottom Bar */}
					<div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 w-full max-w-[90%] md:max-w-3xl">
						<div
							ref={bottomBarRef}
							className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#3a2a1a]/40 backdrop-blur-xl border border-white/20 p-2 pl-6 rounded-[2rem] shadow-2xl">
							<p className="text-sm md:text-base font-medium text-white/90 text-center sm:text-left">
								No clutter. No complicated setup. Just your day, clearly
								planned.
							</p>
							<Magnetic>
								<div className="inline-block">
									<button className="bg-white text-black px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap w-full sm:w-auto cursor-none">
										Join the waitlist
									</button>
								</div>
							</Magnetic>
						</div>
					</div>
				</div>
			</div>

			{/* Spacer to push content down so we can scroll */}
			<div className="h-[100vh] w-full relative z-0 pointer-events-none"></div>

			{/* Scrollable Content Container */}
			<div
				ref={contentRef}
				className="relative z-10 bg-[#f4f4f0] text-black rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.5)] overflow-hidden">
				{/* Solution Section */}
				<section className="px-8 md:px-24 py-32 md:py-48 max-w-7xl mx-auto">
					<div className="max-w-4xl">
						<h2 className="reveal-up text-5xl md:text-7xl font-medium tracking-tight mb-8 leading-[1.1]">
							The <em className="font-serif italic">solution</em> to your
							chaotic mind.
						</h2>
						<p className="reveal-up text-xl md:text-3xl text-gray-600 leading-relaxed max-w-3xl">
							Traditional planners assume you have a linear brain. Fixa is built
							for the rest of us. We embrace the chaos and gently guide it into
							a structured, achievable day.
						</p>
					</div>
				</section>

				{/* Features Section */}
				<section className="px-8 md:px-24 pb-32 md:pb-48 max-w-7xl mx-auto">
					<div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
						<h2 className="reveal-up text-4xl md:text-5xl font-medium tracking-tight leading-tight">
							Everything you need.
							<br />
							<span className="text-gray-400">Nothing you don't.</span>
						</h2>
						<Magnetic>
							<button className="reveal-up flex items-center gap-2 border border-black/10 px-6 py-3 rounded-full hover:bg-black hover:text-white transition-colors cursor-none">
								Explore features <ArrowRight size={16} />
							</button>
						</Magnetic>
					</div>

					<div className="features-grid grid grid-cols-1 md:grid-cols-3 gap-6">
						{[
							{
								title: "Brain Dump",
								desc: "Get everything out of your head and onto the screen. No formatting required.",
							},
							{
								title: "Auto-Sort AI",
								desc: "Our AI categorizes and prioritizes your tasks based on energy levels and urgency.",
							},
							{
								title: "Time Blindness Fix",
								desc: "Visual timers and gentle nudges keep you anchored in the present moment.",
							},
							{
								title: "Focus Mode",
								desc: "One task at a time. The rest of your list disappears until you're ready.",
							},
							{
								title: "Energy Tracking",
								desc: "Plan your hardest tasks for when you actually have the dopamine to do them.",
							},
							{
								title: "Guilt-Free Rollover",
								desc: "Didn't finish? Tasks gently roll over to tomorrow without the red overdue badges.",
							},
						].map((feature, i) => (
							<div
								key={i}
								className="feature-card bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
								<div className="w-12 h-12 bg-[#f4f4f0] rounded-full flex items-center justify-center mb-6 text-xl font-serif italic">
									0{i + 1}
								</div>
								<h3 className="text-2xl font-semibold mb-3 tracking-tight">
									{feature.title}
								</h3>
								<p className="text-gray-600 leading-relaxed">{feature.desc}</p>
							</div>
						))}
					</div>
				</section>

				{/* Social Proof / Testimonial */}
				<section className="bg-[#111] text-white py-32 md:py-48 px-8 md:px-24 flex flex-col items-center justify-center text-center rounded-t-[3rem]">
					<Star className="reveal-up text-[#D4A373] mb-12 w-12 h-12 fill-[#D4A373]" />
					<h2 className="reveal-up text-4xl md:text-6xl lg:text-7xl font-serif italic max-w-5xl leading-[1.1] text-white/90">
						"Fixa finally made me feel like I have control over my day. It's
						quiet, beautiful, and actually works for my brain."
					</h2>
					<p className="reveal-up mt-12 text-lg text-gray-400 font-medium tracking-wide uppercase">
						— Sarah J., Product Designer
					</p>
				</section>

				{/* Final CTA */}
				<section className="bg-[#0a0a0a] text-white py-32 md:py-48 px-8 md:px-24 flex flex-col items-center justify-center text-center">
					<h2 className="reveal-up text-6xl md:text-[8vw] leading-[0.9] tracking-tighter font-medium mb-12">
						Ready to <em className="font-serif italic text-gray-400">focus?</em>
					</h2>
					<Magnetic>
						<button className="reveal-up bg-white text-black px-10 py-5 rounded-full text-lg font-semibold hover:scale-105 transition-transform cursor-none">
							Join the waitlist today
						</button>
					</Magnetic>
				</section>

				{/* Footer */}
				<footer className="bg-[#0a0a0a] text-gray-500 py-8 px-8 md:px-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium">
					<p>© 2026 Fixa. All rights reserved.</p>
					<div className="flex gap-6">
						<a
							href="#"
							className="hover:text-white transition-colors cursor-none">
							Twitter
						</a>
						<a
							href="#"
							className="hover:text-white transition-colors cursor-none">
							Instagram
						</a>
						<a
							href="#"
							className="hover:text-white transition-colors cursor-none">
							Privacy
						</a>
					</div>
				</footer>
			</div>
		</div>
	);
}
