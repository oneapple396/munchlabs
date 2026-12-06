import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { cleanName, NAME_KEY, reloadName } from '../profile/name';
import { makeCode } from '../progress/codes';
import { store } from '../progress/store';

beforeAll(() => preloadPages());
beforeEach(() => {
  localStorage.removeItem(NAME_KEY);
  reloadName();
});

const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};

describe('first name', () => {
  it('keeps only a first name made of letters', () => {
    expect(cleanName('  sam ')).toBe('Sam');
    expect(cleanName('Mia Lopez')).toBe('Mia');
    expect(cleanName('Zoë')).toBe('Zoë');
    expect(cleanName("o'neil")).toBe("O'neil");
    expect(cleanName('<b>Sam</b>')).toBe('BSamb');
    expect(cleanName('123')).toBe('');
    expect(cleanName('a'.repeat(40))).toHaveLength(20);
  });

  it('asks on a new device, then greets the child by name around the site', () => {
    open('#/adventure');
    expect(screen.getByRole('heading', { name: 'Hi! I’m Pip.' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'sam' } });
    fireEvent.click(screen.getByRole('button', { name: /I’m Sam!/ }));
    expect(screen.getByRole('heading', { level: 1, name: /Hi Sam! Start your food science adventure/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Hi, Sam!/ })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(NAME_KEY)!)).toEqual({ asked: true, name: 'Sam' });
    window.location.hash = '#/arcade';
    fireEvent(window, new HashChangeEvent('hashchange'));
    expect(screen.getByRole('heading', { level: 1, name: 'Ready to play, Sam?' })).toBeInTheDocument();
    // The name is not part of the progress code.
    expect(makeCode(store.get())).not.toMatch(/Sam/i);
  });

  it('can be skipped, and the site says explorer instead', () => {
    open('#/adventure');
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Start your food science adventure' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Hi,/ })).toBeNull();
  });

  it('opens the grown-ups page without asking, where the name can be changed or forgotten', () => {
    localStorage.setItem(NAME_KEY, JSON.stringify({ asked: true, name: 'Sam' }));
    reloadName();
    open('#/grown-ups');
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Ava' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save name' }));
    expect(screen.getByText(/Pip calls your child “Ava”/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Forget the name' }));
    expect(localStorage.getItem(NAME_KEY)).toBeNull();
    expect(screen.getByText(/No name is saved/)).toBeInTheDocument();
  });
});
