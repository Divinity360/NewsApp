import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import ArticleCard from '../src/features/articles/components/ArticleCard';
import {Story} from '../src/features/articles/types';

const mockStory: Story = {
  id: 1,
  title: 'Test Article Title',
  url: 'https://example.com/article',
  by: 'testuser',
  score: 42,
  time: Math.floor(Date.now() / 1000) - 3600,
  type: 'story',
  domain: 'example.com',
};

describe('ArticleCard', () => {
  it('renders title and domain', () => {
    const {getByText} = render(
      <ArticleCard story={mockStory} onPress={jest.fn()} />,
    );
    expect(getByText('Test Article Title')).toBeTruthy();
    expect(getByText(/example\.com/)).toBeTruthy();
  });

  it('calls onPress with story when tapped', () => {
    const onPress = jest.fn();
    const {getByText} = render(
      <ArticleCard story={mockStory} onPress={onPress} />,
    );
    fireEvent.press(getByText('Test Article Title'));
    expect(onPress).toHaveBeenCalledWith(mockStory);
  });

  it('displays score in meta', () => {
    const {getByText} = render(
      <ArticleCard story={mockStory} onPress={jest.fn()} />,
    );
    expect(getByText(/42 pts/)).toBeTruthy();
  });
});
