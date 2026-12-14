<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
const { data: catalog } = await useProjects();
const projects = computed(() => catalog.value?.projects ?? []);

gsap.registerPlugin(ScrollTrigger);

// ==================== DATA ====================;
const marqueeItems = Array.from({ length: 40 }, () => 'Projetos / 003');
let scrollAnimation: gsap.core.Tween | null = null;
let marqueeAnimation: gsap.core.Tween | null = null;

const setupScrollAnimations = () => {
  scrollAnimation = gsap.from('.project__card', {
    scrollTrigger: {
      trigger: '.projects__grid',
      start: 'top 80%',
      end: 'top 30%',
      scrub: false,
      markers: false
    },
    opacity: 0,
    scale: 0.8,
    rotateY: -10,
    y: 50,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out'
  });
};

const animateMarquee = () => {
  const marqueeElement = document.querySelector('.projects__marquee');
  if (!marqueeElement) return;

  const totalWidth = marqueeElement.scrollWidth / 3;

  marqueeAnimation = gsap.to(marqueeElement, {
    x: -totalWidth,
    duration: 60,
    ease: 'none',
    repeat: -1,
    onRepeat() {
      gsap.set(marqueeElement, { x: 0 });
    }
  });
};

// ==================== LIFECYCLE ====================
onMounted(async () => {
  await nextTick();

  setupScrollAnimations();
  animateMarquee();
  ScrollTrigger.refresh();
});

onBeforeUnmount(() => {
  scrollAnimation?.scrollTrigger?.kill();
  scrollAnimation?.kill();
  marqueeAnimation?.kill();
});
</script>

<template>
  <section class="projects">
    <div class="projects__container">
      <h2 class="projects__title">003 / Projetos</h2>
    </div>

    <div class="projects__grid">
      <p v-if="!projects.length" role="status">
        Projetos temporariamente indisponíveis.
      </p>
      <UIProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
      />
    </div>

    <div class="projects__marquee-wrapper">
      <div class="projects__marquee">
        <span v-for="(item, index) in marqueeItems" :key="index">
          {{ item }}
        </span>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.projects {
  padding: 5rem 0;
  position: relative;
  overflow: hidden;

  &__container {
    display: flex;
    align-items: center;
    gap: 1rem;

    padding: 0 10rem;
    margin: 0 auto;
    margin-bottom: 5rem;

    @media (max-width: 900px) {
      padding: 0 5rem;
    }
  }

  &__title {
    font-size: 1.5rem;
    text-align: center;
    color: $color-ice-gray;

    &:nth-child(1) {
      text-align: start;
    }

    &:nth-child(2) {
      text-align: end;
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;

    max-width: 1300px;
    padding: 0 5rem;
    margin: 0 auto;

    @media (max-width: 900px) {
      padding: 0 1rem;
    }

    @media (max-width: 790px) {
      grid-template-columns: repeat(1, minmax(0, 1fr));
    }

    @media (min-width: 1091px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));

      & > *:last-child {
        grid-column: span 1;
      }

      & > *:last-child:nth-child(3n + 1) {
        grid-column: span 3;
      }

      & > *:last-child:nth-child(3n + 2) {
        grid-column: span 2;
      }
    }
  }

  &__marquee-wrapper {
    position: absolute;
    top: 0;

    -webkit-user-select: none;
    -ms-user-select: none;
    user-select: none;

    width: 100%;
    height: 2rem;
    padding-top: 10rem;

    transform-origin: top right;
    transform: rotate(90deg);

    @media (max-width: 1820px) {
      padding-top: 5rem;
    }

    @media (max-width: 1430px) {
      display: none;
    }
  }

  &__marquee {
    display: flex;
    gap: 2rem;
    width: max-content;
    white-space: nowrap;

    font-size: 1rem;
    font-weight: 900;
    line-height: 2rem;
    color: $color-ice-gray;
  }
}
</style>
