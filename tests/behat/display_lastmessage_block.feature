@block @block_mylastforummessages
Feature: Mylastforummessages block displays the latest forum posts
  In order to be aware of the course announcements and last messages
  As a user
  I need to see the latest forum posts of my courses on my dashboard

  Background:
    Given the following "users" exist:
      | username | firstname | lastname | email                |
      | student1 | Student   | 1        | student1@example.com |
      | teacher1 | Teacher   | 1        | teacher1@example.com |
    And the following "courses" exist:
      | fullname    | shortname |
      | Course test | CTest     |
      | Other       | OTHER     |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | student1 | CTest  | student        |
      | teacher1 | CTest  | editingteacher |
      | teacher1 | OTHER  | editingteacher |
    And the following "activities" exist:
      | activity | name              | course | idnumber | type    |
      | forum    | Announcements     | CTest  | news     | news    |
      | forum    | Course blog forum | CTest  | blog     | blog    |
      | forum    | Other forum       | OTHER  | other    | general |
    And the following "mod_forum > discussions" exist:
      | user     | forum | name             | message       |
      | teacher1 | blog  | Discussion One   | Not important |
      | teacher1 | blog  | Discussion Two   | Not important |
      | teacher1 | news  | Discussion Three | Urgent news   |
      | teacher1 | other | Hidden topic     | Not visible   |
    And the following "blocks" exist:
      | blockname           | contextlevel | reference | pagetypepattern | defaultregion |
      | mylastforummessages | User         | student1  | my-index        | content       |

  @javascript
  Scenario: Latest posts of my courses are displayed and can be filtered
    When I log in as "student1"
    Then I should see "Discussion One" in the "My last forum messages" "block"
    And I should see "Discussion Two" in the "My last forum messages" "block"
    And I should see "Discussion Three" in the "My last forum messages" "block"
    And I should not see "Hidden topic" in the "My last forum messages" "block"
    And I click on "Announcements" "button" in the "My last forum messages" "block"
    And I should see "Discussion Three" in the "My last forum messages" "block"
    And I should not see "Discussion One" in the "My last forum messages" "block"
    And I click on "All" "button" in the "My last forum messages" "block"
    And I should see "Discussion One" in the "My last forum messages" "block"

  @javascript
  Scenario: The view all page lists and searches the posts
    When I log in as "student1"
    And I click on "View all messages" "link" in the "My last forum messages" "block"
    Then I should see "Latest forum posts"
    And I should see "Discussion One"
    And I should see "Discussion Three"
    And I set the field "Search" to "Urgent"
    And I press "Apply"
    And I should see "Discussion Three"
    And I should not see "Discussion One"

  @javascript
  Scenario: Posts can be searched from the block and the chosen layout is remembered
    When I log in as "student1"
    And I set the field "Search" in the "My last forum messages" "block" to "Urgent"
    Then I should see "Discussion Three" in the "My last forum messages" "block"
    And I should not see "Discussion One" in the "My last forum messages" "block"
    And I set the field "Search" in the "My last forum messages" "block" to "Nothing matches"
    And I should see "No result" in the "My last forum messages" "block"
    And I click on "Clear the search" "button" in the "My last forum messages" "block"
    And I should see "Discussion One" in the "My last forum messages" "block"
    And I click on "Timeline" "button" in the "My last forum messages" "block"
    And the "aria-pressed" attribute of "Timeline" "button" should contain "true"
    And I reload the page
    And the "aria-pressed" attribute of "Timeline" "button" should contain "true"
    And the "aria-pressed" attribute of "List" "button" should contain "false"
