import type { Page } from '@playwright/test'
import { addTask, expect, test } from './fixtures.ts'

async function createProject(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).first().click()
  await page.getByLabel('Name').fill(name)
  await page.getByRole('button', { name: 'Create project' }).click()
}

test('projects can be edited, reordered, archived and restored', async ({ page, cspViolations }) => {
  await page.goto('/')
  await createProject(page, 'Garden')
  await createProject(page, 'Work')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible()

  const active = page.getByRole('region', { name: 'Active' })
  await active.getByRole('button', { name: 'Actions for Work' }).click()
  await page.getByRole('menuitem', { name: 'Move up' }).click()
  await expect(active.getByRole('link')).toHaveText(['Work', 'Garden'])

  await active.getByRole('button', { name: 'Move Garden' }).dragTo(active.getByRole('listitem').first(), {
    targetPosition: { x: 40, y: 4 },
  })
  await expect(active.getByRole('link')).toHaveText(['Garden', 'Work'])

  await active.getByRole('button', { name: 'Actions for Garden' }).press('Enter')
  await page.getByRole('menuitem', { name: 'Edit' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit project' })
  await dialog.getByLabel('Name').fill('Backyard')
  await dialog.getByRole('radio', { name: 'Green' }).click()
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(active.getByRole('link', { name: 'Backyard' })).toBeVisible()

  await active.getByRole('button', { name: 'Actions for Work' }).click()
  await page.getByRole('menuitem', { name: 'Archive' }).click()
  const archived = page.getByRole('region', { name: 'Archived' })
  await expect(archived.getByRole('link', { name: 'Work' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Work', exact: true })).toHaveCount(1)
  await archived.getByRole('button', { name: 'Actions for Work' }).click()
  await page.getByRole('menuitem', { name: 'Unarchive' }).click()
  await expect(active.getByRole('link')).toHaveText(['Backyard', 'Work'])
  expect(await cspViolations()).toEqual([])
})

test('deleting a project keeps its tasks or sends them to Deleted', async ({ page }) => {
  await page.goto('/')
  await createProject(page, 'Trip')
  await createProject(page, 'Old')
  await page.getByRole('link', { name: 'Trip' }).click()
  await addTask(page, 'Book hotel')
  await page.getByRole('link', { name: 'Old', exact: true }).click()
  await addTask(page, 'Forgotten idea')

  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  const active = page.getByRole('region', { name: 'Active' })
  await expect(active.getByRole('listitem').filter({ hasText: 'Trip' })).toContainText('1 pending · 0 done')
  await active.getByRole('button', { name: 'Actions for Trip' }).click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  const confirm = page.getByRole('dialog', { name: 'Delete “Trip”?' })
  await expect(confirm).toContainText('The project has 1 task.')
  await expect(confirm).toContainText('Either way, the task leaves this project')
  await confirm.getByRole('button', { name: 'Delete project' }).click()
  await expect(active.getByRole('link', { name: 'Trip' })).toHaveCount(0)

  await active.getByRole('button', { name: 'Actions for Old' }).click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  const second = page.getByRole('dialog', { name: 'Delete “Old”?' })
  await second.getByRole('radio', { name: 'Move it to Deleted' }).click()
  await second.getByRole('button', { name: 'Delete project' }).click()
  await expect(page.getByText('No projects yet. Create one to group your tasks.')).toBeVisible()

  await page.getByRole('link', { name: 'All', exact: true }).click()
  await expect(page.getByRole('region', { name: 'To do' })).toContainText('Book hotel')
  await expect(page.getByRole('region', { name: 'Deleted', exact: true })).toContainText('Forgotten idea')
})

test('titles and project names have a length limit with a counter near the end', async ({ page }) => {
  await page.goto('/#/all')
  await page.getByRole('button', { name: 'New task', exact: true }).click()
  const taskDialog = page.getByRole('dialog', { name: 'New task' })
  await taskDialog.getByLabel('Title').fill('x'.repeat(130))
  await expect(taskDialog.getByLabel('Title')).toHaveValue('x'.repeat(120))
  await expect(taskDialog.getByText('120/120')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'New project' }).first().click()
  const projectDialog = page.getByRole('dialog', { name: 'New project' })
  await projectDialog.getByLabel('Name').fill('y'.repeat(40))
  await expect(projectDialog.getByLabel('Name')).toHaveValue('y'.repeat(30))
  await expect(projectDialog.getByText('30/30')).toBeVisible()
})
