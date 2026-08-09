<script setup lang="ts">
import { gsap } from 'gsap';
import { onBeforeUnmount } from 'vue';
import type { Project } from '~/types/project';
import { useProjectStore } from '~/stores/projectStore';
import { useRouter } from 'vue-router';

defineProps<{
  project: Project;
}>();

const projectStore = useProjectStore();
const router = useRouter();
const animationsMap = new Map<HTMLElement, gsap.core.Tween>();

// ==================== NAVIGATION ====================
const navigateToProject = (projectItem: Project): void => {
  projectStore.setProjectProps(projectItem);

  router.push({
    name: 'Projects-name',
    params: { name: projectItem.title }
  });
};

// ==================== ANIMATIONS ====================
const createCardAnimation = (element: HTMLElement): gsap.core.Tween | null => {
  const watermark = element.querySelector<HTMLElement>('.project__watermark');
  const paragraph = watermark?.querySelector<HTMLParagraphElement>('p');

  if (!watermark || !paragraph) return null;

  const animation = gsap.to(watermark, {
    x: -(paragraph.offsetWidth + 48),
    duration: 10,
    repeat: -1,
    paused: true
  });

  animationsMap.set(element, animation);
  return animation;
};

const handleCardMouseEnter = (event: MouseEvent): void => {
  if (!(event.currentTarget instanceof HTMLElement)) return;

  const card = event.currentTarget;
  const animation = animationsMap.get(card) ?? createCardAnimation(card);

  if (animation) {
    animation.play();
  }
};

const handleCardMouseLeave = (event: MouseEvent): void => {
  if (!(event.currentTarget instanceof HTMLElement)) return;

  const card = event.currentTarget;
  const animation = animationsMap.get(card);

  if (animation) {
    animation.pause();
  }
};

// ==================== LIFECYCLE ====================
onBeforeUnmount(() => {
  animationsMap.forEach((animation) => animation.kill());
  animationsMap.clear();
});
</script>

<template>
  <div
    class="project__card"
    @click="navigateToProject(project)"
    @mouseenter="handleCardMouseEnter"
    @mouseleave="handleCardMouseLeave"
  >
    <div class="project__header">
      <span>{{ project.year }}</span>
      <Icon class="project__icon" name="material-symbols:arrow-outward" />
    </div>
    <div class="project__content">
      <p class="project__description">{{ project.category }}</p>
      <h3 class="project__description-title">{{ project.title }}</h3>
      <ul class="project__technologies">
        <li v-for="tech in project.technologies" :key="tech.name">
          <Icon class="project__tech-icon" :name="tech.icon" />
        </li>
      </ul>
    </div>
    <div class="project__watermark">
      <p>{{ project.title }}</p>
      <p>{{ project.title }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.project {
  &__card {
    position: relative;
    overflow: hidden;

    display: flex;
    justify-content: space-between;
    flex-direction: column;

    height: 35rem;
    padding: 2rem;

    border: 1px solid $color-ice-gray;
    background-color: var(--color-mist-blue);
    color: $color-ice-gray;
    transition: background-color 0.5s ease;

    &:hover {
      box-shadow: 0px 0px 0px 3px rgba(255, 255, 255, 1);

      .project__icon {
        opacity: 1;
      }

      .project__watermark {
        bottom: 0;
        z-index: 9999;
      }

      .project__content {
        transform: translateY(200%);
      }
    }
  }

  &__header {
    display: flex;
    justify-content: space-between;
  }

  &__icon {
    font-size: 2rem;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &__description {
    margin: 0;
  }

  &__technologies {
    display: flex;
    gap: 1rem;

    margin-top: 1rem;
  }

  &__tech-icon {
    font-size: 1.1rem;
  }

  &__content {
    transition: all 0.6s ease;
  }

  &__watermark {
    position: absolute;
    bottom: -500px;

    display: flex;
    gap: 3rem;

    font-size: 10rem;
    text-transform: uppercase;
    white-space: nowrap;
    transition: bottom 0.6s ease;

    -webkit-touch-callout: none;
    -webkit-user-select: none;
    -khtml-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
  }
}
</style>
