
package com.pm.gamelearn.DTO;

public class LeaderboardDTO {

    private long rank;
    private String firstName;
    private String lastName;
    private Integer xp;


    public LeaderboardDTO(String firstName, String lastName, Integer xp) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.xp = xp;
    }

    public long getRank() {
        return rank;
    }

    public void setRank(long rank) {
        this.rank = rank;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public Integer getXp() {
        return xp;
    }

    public void setXp(Integer xp) {
        this.xp = xp;
    }
}