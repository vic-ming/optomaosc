import { Flex, rem, Text, Image, Button } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Carousel } from '@mantine/carousel';
import React, { memo, useRef } from 'react';
import { CarouselProps } from '@mantine/carousel/lib/Carousel';
import Autoplay from 'embla-carousel-autoplay';

const WelcomeSlide = () => {
  const { t } = useTranslation();

  return (
    <Flex h="100%" direction="column" justify="center">
      <Flex align="center" pb="4.9%">
        <Image src="/assets/osc.png" alt="OSC Intro" fit="contain" />
      </Flex>
      <Flex direction="column">
        <Text color="#FFFFFF" ta="center" fw={700} fz="26px" pb="1.73%">
          Welcome to Optoma Solutions Center
        </Text>
        <Text color="#FFFFFF" ta="center" fw={500} fz="16px" mx="auto" style={{ maxWidth: '646px' }}>
          Empower your SaaS business with Optoma Solutions Center, designed to
          streamline channel partner and regional management for SaaS success.
        </Text>
      </Flex>
    </Flex>
  );
};

const Welcome = (props: CarouselProps) => {
  const autoplay = useRef(Autoplay({ delay: 8000 }));

  return (
    <Carousel
      withControls={false}
      // withIndicators
      plugins={[autoplay.current]}
      onMouseEnter={autoplay.current.stop}
      onMouseLeave={autoplay.current.reset}
      styles={{
        root: {
          height: '100%',
          width: '100%',
          minWidth: '360px',
        },
        viewport: {
          height: '100%',
        },
        container: {
          height: '100%',
        },
        indicators: {
          bottom: '-1.5%',
          gap: rem(20),
        },
        indicator: {
          width: rem(8),
          height: rem(8),
        },
      }}
      {...props}
    >
      <Carousel.Slide>
        <WelcomeSlide />
      </Carousel.Slide>
    </Carousel>
  );
};

export default memo(Welcome);
